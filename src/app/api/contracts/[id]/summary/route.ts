import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireContractAccessApi } from "@/lib/auth-guards";
import { enforceRateLimit } from "@/lib/rate-limit";
import { generateSummary } from "@/services/summary.service";
import { toErrorResponse, AppError } from "@/lib/errors";

export const runtime = "nodejs";
export const maxDuration = 120;

async function currentVersionId(contractId: string): Promise<string> {
  const version = await prisma.contractVersion.findFirst({
    where: { contractId, isCurrent: true },
    select: { id: true },
  });
  if (!version) throw new AppError("No current version found for this contract.", 404);
  return version.id;
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await requireContractAccessApi(id);

    const summary = await prisma.contractSummary.findFirst({
      where: { contractId: id },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ summary });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { userId } = await requireContractAccessApi(id);
    await enforceRateLimit(`summary:${userId}`, { limit: 20, windowMs: 60 * 60 * 1000 });
    const versionId = await currentVersionId(id);

    const force = new URL(req.url).searchParams.get("force") === "true";
    const summary = await generateSummary({ contractId: id, versionId, force });
    return NextResponse.json({ summary });
  } catch (err) {
    return toErrorResponse(err);
  }
}
