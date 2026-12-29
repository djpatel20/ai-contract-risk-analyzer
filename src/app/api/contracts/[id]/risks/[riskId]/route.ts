import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireContractAccessApi } from "@/lib/auth-guards";
import { AppError, toErrorResponse } from "@/lib/errors";

export const runtime = "nodejs";

const patchRiskSchema = z.object({
  dismissed: z.boolean(),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string; riskId: string }> },
) {
  try {
    const { id, riskId } = await params;
    await requireContractAccessApi(id);

    const { dismissed } = patchRiskSchema.parse(await req.json());
    const existing = await prisma.riskFinding.findFirst({
      where: { id: riskId, contractId: id },
      select: { id: true },
    });
    if (!existing) throw new AppError("Risk finding not found.", 404);

    const risk = await prisma.riskFinding.update({
      where: { id: riskId },
      data: { dismissed },
    });

    return NextResponse.json({ risk });
  } catch (err) {
    return toErrorResponse(err);
  }
}
