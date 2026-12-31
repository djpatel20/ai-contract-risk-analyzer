"use server";

import { z } from "zod";
import { headers } from "next/headers";

import { prisma } from "@/lib/db";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import { issueEmailVerificationToken } from "@/services/tokens.service";
import { sendVerificationEmail } from "@/services/email.service";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import type { ActionState } from "@/types/actions";

const GENERIC_MESSAGE =
  "If an unverified account exists for that email, a new verification link has been sent.";

export async function resendVerification(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return { status: "error", message: "Enter a valid email address.", fieldErrors };
  }

  const { email } = parsed.data;
  const ip = getClientIp(await headers());

  const [byEmail, byIp] = await Promise.all([
    checkRateLimit(`resend-verification:email:${email}`, { limit: 3, windowMs: 60 * 60 * 1000 }),
    checkRateLimit(`resend-verification:ip:${ip}`, { limit: 10, windowMs: 60 * 60 * 1000 }),
  ]);
  if (!byEmail.success || !byIp.success) {
    return { status: "success", message: GENERIC_MESSAGE };
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, passwordHash: true, emailVerified: true },
  });

  if (user?.passwordHash && !user.emailVerified) {
    const token = await issueEmailVerificationToken(user.id);
    try {
      await sendVerificationEmail({ to: email, name: user.name ?? "there", token });
    } catch (err) {
      console.error("Failed to resend verification email:", err);
      return {
        status: "error",
        message: "Unable to send verification email right now. Please try again shortly.",
      };
    }
  }

  return { status: "success", message: GENERIC_MESSAGE };
}
