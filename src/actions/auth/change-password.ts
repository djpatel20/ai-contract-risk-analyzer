"use server";

import { z } from "zod";
import { compare, hash } from "bcryptjs";

import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { changePasswordSchema } from "@/lib/validations/auth";
import type { ActionState } from "@/types/actions";

export async function changePassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await auth();
  if (!session?.user) return { status: "error", message: "You must be signed in." };

  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return { status: "error", message: "Please fix the errors below.", fieldErrors };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { passwordHash: true },
  });

  if (!user?.passwordHash) {
    return {
      status: "error",
      message: "This account signed up via a social login and has no password to change.",
    };
  }

  const valid = await compare(parsed.data.currentPassword, user.passwordHash);
  if (!valid) {
    return {
      status: "error",
      message: "Current password is incorrect.",
      fieldErrors: { currentPassword: ["Current password is incorrect."] },
    };
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: { passwordHash: await hash(parsed.data.password, 12) },
  });

  return { status: "success", message: "Your password has been updated." };
}
