import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireContractAccessApi } from "@/lib/auth-guards";
import { toErrorResponse } from "@/lib/errors";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await requireContractAccessApi(id);

    const contract = await prisma.contract.findUniqueOrThrow({
      where: { id },
      select: { status: true, errorMessage: true },
    });

    return NextResponse.json(contract);
  } catch (err) {
    return toErrorResponse(err);
  }
}
