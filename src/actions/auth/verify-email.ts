"use server";

import { verifyEmailSchema } from "@/lib/validations/auth";
import { consumeEmailVerificationToken } from "@/services/tokens.service";
import type { ActionState } from "@/types/actions";

export async function verifyEmail(token: string): Promise<ActionState> {
  const parsed = verifyEmailSchema.safeParse({ token });
  if (!parsed.success) {
    return { status: "error", message: "Invalid or missing verification token." };
  }

  const result = await consumeEmailVerificationToken(parsed.data.token);
  if (!result) {
    return {
      status: "error",
      message: "This verification link is invalid or has expired. Request a new one from the login page.",
    };
  }

  return { status: "success", message: "Your email has been verified. You can now log in." };
}
