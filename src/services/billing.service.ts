import { createHmac, timingSafeEqual } from "node:crypto";
import Razorpay from "razorpay";
import { prisma } from "@/lib/db";
import { AppError } from "@/lib/errors";

export const PRO_PRICE_INR = 199;
export const PRO_PRICE_PAISE = PRO_PRICE_INR * 100;
export const PRO_DURATION_MS = 30 * 24 * 60 * 60 * 1000;
export const FREE_MONTHLY_CONTRACT_LIMIT = 3;

function getRazorpayCredentials() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) {
    throw new AppError("Razorpay is not configured on this server.", 503);
  }
  return { keyId, keySecret };
}

function safeHexEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function isActivePro(plan: "FREE" | "PRO", planExpiresAt: Date | null): boolean {
  return plan === "PRO" && (!planExpiresAt || planExpiresAt > new Date());
}

export async function createProOrder(userId: string) {
  const { keyId, keySecret } = getRazorpayCredentials();

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { id: true, email: true, name: true, plan: true, planExpiresAt: true },
  });

  if (isActivePro(user.plan, user.planExpiresAt)) {
    throw new AppError("Your account already has an active Pro plan.", 409);
  }

  const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
  const receipt = `pro_${userId.slice(0, 10)}_${Date.now()}`;

  const order = await razorpay.orders.create({
    amount: PRO_PRICE_PAISE,
    currency: "INR",
    receipt,
    notes: { userId, plan: "PRO" },
  });

  await prisma.payment.create({
    data: {
      userId,
      razorpayOrderId: order.id,
      amountPaise: PRO_PRICE_PAISE,
      currency: "INR",
      plan: "PRO",
      status: "CREATED",
    },
  });

  return {
    orderId: order.id,
    amountPaise: PRO_PRICE_PAISE,
    currency: "INR",
    keyId,
    userEmail: user.email,
    userName: user.name ?? "Customer",
  };
}

export async function markPaymentCaptured(args: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  expectedUserId?: string;
}) {
  const payment = await prisma.payment.findUnique({
    where: { razorpayOrderId: args.razorpayOrderId },
  });
  if (!payment) {
    throw new AppError("Payment order not found.", 404);
  }
  if (args.expectedUserId && payment.userId !== args.expectedUserId) {
    throw new AppError("Forbidden.", 403);
  }
  if (payment.status === "CAPTURED") {
    return { alreadyCaptured: true };
  }

  const planExpiresAt = new Date(Date.now() + PRO_DURATION_MS);

  await prisma.$transaction([
    prisma.payment.update({
      where: { id: payment.id },
      data: { status: "CAPTURED", razorpayPaymentId: args.razorpayPaymentId },
    }),
    prisma.user.update({
      where: { id: payment.userId },
      data: { plan: "PRO", planExpiresAt },
    }),
  ]);

  return { alreadyCaptured: false, planExpiresAt };
}

export async function markPaymentFailed(razorpayOrderId: string) {
  await prisma.payment.updateMany({
    where: { razorpayOrderId, status: "CREATED" },
    data: { status: "FAILED" },
  });
}

export async function verifyRazorpayPayment(args: {
  userId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}) {
  const { keySecret } = getRazorpayCredentials();
  const expected = createHmac("sha256", keySecret)
    .update(`${args.razorpayOrderId}|${args.razorpayPaymentId}`)
    .digest("hex");

  if (!safeHexEqual(expected, args.razorpaySignature)) {
    throw new AppError("Invalid payment signature.", 400);
  }

  return markPaymentCaptured({
    razorpayOrderId: args.razorpayOrderId,
    razorpayPaymentId: args.razorpayPaymentId,
    expectedUserId: args.userId,
  });
}

export function verifyRazorpayWebhookSignature(rawBody: string, signature: string): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!secret || !signature) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeHexEqual(expected, signature);
}

export async function getUserBillingSummary(userId: string) {
  const thirtyDaysAgo = new Date(Date.now() - PRO_DURATION_MS);

  const [user, monthlyUploads, payments] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { plan: true, planExpiresAt: true },
    }),
    prisma.contract.count({
      where: { userId, createdAt: { gte: thirtyDaysAgo } },
    }),
    prisma.payment.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        razorpayOrderId: true,
        razorpayPaymentId: true,
        amountPaise: true,
        currency: true,
        plan: true,
        status: true,
        createdAt: true,
      },
    }),
  ]);

  const pro = isActivePro(user.plan, user.planExpiresAt);

  return {
    plan: pro ? ("PRO" as const) : ("FREE" as const),
    planExpiresAt: pro ? user.planExpiresAt : null,
    isPro: pro,
    monthlyUploads,
    freeLimit: FREE_MONTHLY_CONTRACT_LIMIT,
    payments,
    razorpayConfigured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
  };
}

export async function assertCanUploadContract(userId: string): Promise<void> {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { plan: true, planExpiresAt: true },
  });

  if (isActivePro(user.plan, user.planExpiresAt)) return;

  const thirtyDaysAgo = new Date(Date.now() - PRO_DURATION_MS);
  const count = await prisma.contract.count({
    where: { userId, createdAt: { gte: thirtyDaysAgo } },
  });

  if (count >= FREE_MONTHLY_CONTRACT_LIMIT) {
    throw new AppError(
      `Free plan limit reached (${FREE_MONTHLY_CONTRACT_LIMIT} contracts / 30 days). Upgrade to Pro in Settings > Billing.`,
      402,
    );
  }
}
