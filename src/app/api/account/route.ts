import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUserApi } from "@/lib/auth-guards";
import { deleteObject } from "@/lib/storage/blob";
import { toErrorResponse } from "@/lib/errors";

export const runtime = "nodejs";

export async function DELETE() {
  try {
    const user = await requireUserApi();

    const versions = await prisma.contractVersion.findMany({
      where: { contract: { userId: user.id } },
      select: { storageKey: true },
    });

    await prisma.user.delete({ where: { id: user.id } });
    await Promise.all(versions.map((v) => deleteObject(v.storageKey)));

    return NextResponse.json({ success: true });
  } catch (err) {
    return toErrorResponse(err);
  }
}
