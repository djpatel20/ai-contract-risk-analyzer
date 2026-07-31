"use server";

import { z } from "zod";
import { hash } from "bcryptjs";

import { prisma } from "@/lib/db";
import { resetPasswordSchema } from "@/lib/validations/auth";
import { consumePasswordResetToken } from "@/services/tokens.service";
import type { ActionState } from "@/types/actions";

export async function resetPassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = resetPasswordSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return { status: "error", message: "Please fix the errors below.", fieldErrors };
  }

  const { token, password } = parsed.data;
  const result = await consumePasswordResetToken(token);
  if (!result) {
    return {
      status: "error",
      message: "This reset link is invalid or has expired. Request a new one.",
    };
  }

  // Known MVP limitation: under the JWT session strategy, any session
  // already issued before this reset remains valid until it expires
  // (maxAge). Session revocation would need a tokenVersion column checked
  // in the (I/O-free) jwt callback, or a move to strategy:"database".
  await prisma.user.update({
    where: { id: result.userId },
    data: { passwordHash: await hash(password, 12) },
  });

  return { status: "success", message: "Your password has been reset. You can now log in." };
}
