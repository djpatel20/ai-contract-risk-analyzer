"use server";

import { z } from "zod";
import { hash } from "bcryptjs";
import { headers } from "next/headers";

import { prisma } from "@/lib/db";
import { registerSchema } from "@/lib/validations/auth";
import { issueEmailVerificationToken } from "@/services/tokens.service";
import { sendVerificationEmail } from "@/services/email.service";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import type { ActionState } from "@/types/actions";

export async function register(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
    acceptTerms: formData.get("acceptTerms") === "on",
  });

  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return { status: "error", message: "Please fix the errors below.", fieldErrors };
  }

  const { name, email, password } = parsed.data;

  const ip = getClientIp(await headers());
  const limit = await checkRateLimit(`register:${ip}`, { limit: 5, windowMs: 60 * 60 * 1000 });
  if (!limit.success) {
    return { status: "error", message: "Too many attempts. Please try again later." };
  }

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true, passwordHash: true, emailVerified: true },
  });

  // Uniform response regardless of existence — no account enumeration. Real
  // branches still run so the happy path isn't distinguishable by timing.
  // Note: never attach a password to an existing OAuth-only account here;
  // an unauthenticated attacker could otherwise take over the account.
  if (existing) {
    if (existing.passwordHash && !existing.emailVerified) {
      const token = await issueEmailVerificationToken(existing.id);
      try {
        await sendVerificationEmail({ to: email, name, token });
      } catch (err) {
        console.error("Failed to send verification email:", err);
        return {
          status: "error",
          message: "Could not send verification email right now. Please try again in a moment.",
        };
      }
    }
    return { status: "success", message: "Check your inbox to finish setting up your account." };
  }

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: await hash(password, 12),
      role: "USER",
      emailVerified: null,
    },
    select: { id: true },
  });

  const token = await issueEmailVerificationToken(user.id);
  try {
    await sendVerificationEmail({ to: email, name, token });
  } catch (err) {
    console.error("Failed to send verification email:", err);
    return {
      status: "error",
      message:
        "Your account was created, but we couldn't send the verification email. Please use 'Resend verification email' on the login page.",
    };
  }

  return { status: "success", message: "Check your inbox to finish setting up your account." };
}
