"use server";

import { z } from "zod";
import { headers } from "next/headers";

import { prisma } from "@/lib/db";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import { issuePasswordResetToken } from "@/services/tokens.service";
import { sendPasswordResetEmail } from "@/services/email.service";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import type { ActionState } from "@/types/actions";

const GENERIC_MESSAGE = "If an account exists for that email, a reset link has been sent.";

export async function forgotPassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return { status: "error", message: "Please fix the errors below.", fieldErrors };
  }

  const { email } = parsed.data;
  const h = await headers();
  const ip = getClientIp(h);

  const [byEmail, byIp] = await Promise.all([
    checkRateLimit(`forgot-password:email:${email}`, { limit: 3, windowMs: 60 * 60 * 1000 }),
    checkRateLimit(`forgot-password:ip:${ip}`, { limit: 10, windowMs: 60 * 60 * 1000 }),
  ]);
  if (!byEmail.success || !byIp.success) {
    // Same generic message — do not reveal that rate limiting kicked in
    // differently for a known vs. unknown address.
    return { status: "success", message: GENERIC_MESSAGE };
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, passwordHash: true },
  });

  if (user?.passwordHash) {
    const token = await issuePasswordResetToken(user.id);
    try {
      await sendPasswordResetEmail({ to: email, name: user.name ?? "there", token });
    } catch (err) {
      console.error("Failed to send password reset email:", err);
      return {
        status: "error",
        message: "Unable to send reset email right now. Please try again shortly.",
      };
    }
  }

  return { status: "success", message: GENERIC_MESSAGE };
}
