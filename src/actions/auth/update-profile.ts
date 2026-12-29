"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { put } from "@vercel/blob";

import { auth, unstable_update } from "@/auth";
import { prisma } from "@/lib/db";
import { updateProfileSchema } from "@/lib/validations/auth";
import type { ActionState } from "@/types/actions";

const ALLOWED_IMAGE_TYPES = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const MAX_DATA_URI_BYTES = 512 * 1024;

export async function updateProfile(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await auth();
  if (!session?.user) return { status: "error", message: "You must be signed in." };

  const parsed = updateProfileSchema.pick({ name: true }).safeParse({
    name: formData.get("name"),
  });

  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return { status: "error", message: "Please fix the errors below.", fieldErrors };
  }

  const { name } = parsed.data;
  const removeImage = formData.get("removeImage") === "true";
  const avatarFile = formData.get("avatar");

  let nextImage: string | null | undefined;

  if (removeImage) {
    nextImage = null;
  } else if (avatarFile instanceof File && avatarFile.size > 0) {
    const ext = ALLOWED_IMAGE_TYPES.get(avatarFile.type);
    if (!ext) {
      return {
        status: "error",
        message: "Only PNG, JPG, WebP, or GIF images are supported.",
      };
    }
    if (avatarFile.size > MAX_AVATAR_BYTES) {
      return {
        status: "error",
        message: "Profile image must be 2MB or smaller.",
      };
    }

    const buffer = Buffer.from(await avatarFile.arrayBuffer());
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const { url } = await put(
        `avatars/${session.user.id}-${Date.now()}.${ext}`,
        buffer,
        { access: "public", contentType: avatarFile.type },
      );
      nextImage = url;
    } else {
      if (avatarFile.size > MAX_DATA_URI_BYTES) {
        return {
          status: "error",
          message: "Without Blob storage configured, image must be 512KB or smaller.",
        };
      }
      nextImage = `data:${avatarFile.type};base64,${buffer.toString("base64")}`;
    }
  }

  const updated = await prisma.user.update({
    where: { id: session.user.id },
    data: {
      name,
      ...(nextImage !== undefined ? { image: nextImage } : {}),
    },
    select: { name: true, image: true },
  });

  // Refresh the JWT claims without forcing a re-login.
  await unstable_update({ user: { name: updated.name, image: updated.image } });
  revalidatePath("/settings");
  revalidatePath("/dashboard");

  return { status: "success", message: "Profile updated." };
}
