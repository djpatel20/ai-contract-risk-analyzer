import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireContractAccessApi } from "@/lib/auth-guards";
import { deleteObject } from "@/lib/storage/blob";
import { renameContractSchema } from "@/lib/validations/contract";
import { toErrorResponse } from "@/lib/errors";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await requireContractAccessApi(id);

    const contract = await prisma.contract.findUniqueOrThrow({
      where: { id },
      include: {
        versions: { where: { isCurrent: true }, take: 1 },
        summaries: { orderBy: { createdAt: "desc" }, take: 1 },
        risks: { orderBy: { createdAt: "desc" } },
      },
    });

    return NextResponse.json({ contract });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await requireContractAccessApi(id);

    const { title } = renameContractSchema.parse(await req.json());
    const contract = await prisma.contract.update({
      where: { id },
      data: { title },
      select: { id: true, title: true },
    });

    return NextResponse.json({ contract });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await requireContractAccessApi(id);

    const versions = await prisma.contractVersion.findMany({
      where: { contractId: id },
      select: { storageKey: true },
    });

    await prisma.contract.delete({ where: { id } });
    await Promise.all(versions.map((v) => deleteObject(v.storageKey)));

    return NextResponse.json({ success: true });
  } catch (err) {
    return toErrorResponse(err);
  }
}
