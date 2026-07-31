"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { auth, unstable_update } from "@/auth";
import { prisma } from "@/lib/db";
import { updateProfileSchema } from "@/lib/validations/auth";
import type { ActionState } from "@/types/actions";

export async function updateProfile(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await auth();
  if (!session?.user) return { status: "error", message: "You must be signed in." };

  const parsed = updateProfileSchema.safeParse({
    name: formData.get("name"),
    image: formData.get("image") ?? "",
  });

  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return { status: "error", message: "Please fix the errors below.", fieldErrors };
  }

  const { name, image } = parsed.data;

  await prisma.user.update({
    where: { id: session.user.id },
    data: { name, image: image || null },
  });

  // Refresh the JWT claims without forcing a re-login.
  await unstable_update({ user: { name, image: image || null } });
  revalidatePath("/settings");

  return { status: "success", message: "Profile updated." };
}
