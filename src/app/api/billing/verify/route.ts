import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUserApi } from "@/lib/auth-guards";
import { verifyRazorpayPayment } from "@/services/billing.service";
import { toErrorResponse } from "@/lib/errors";

export const runtime = "nodejs";

const VerifySchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const user = await requireUserApi();
    const body = VerifySchema.parse(await req.json());

    const result = await verifyRazorpayPayment({
      userId: user.id,
      razorpayOrderId: body.razorpay_order_id,
      razorpayPaymentId: body.razorpay_payment_id,
      razorpaySignature: body.razorpay_signature,
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return toErrorResponse(err);
  }
}
