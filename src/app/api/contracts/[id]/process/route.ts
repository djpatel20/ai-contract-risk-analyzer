import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireContractAccessApi } from "@/lib/auth-guards";
import { enforceRateLimit } from "@/lib/rate-limit";
import { processContractVersion } from "@/services/contract-ingest.service";
import { toErrorResponse, AppError } from "@/lib/errors";

// MVP: runs the full pipeline inline in the request. Fine for a handful of
// contracts; migrate to a real queue (BullMQ + Redis, or a background
// function) before the first 100-page contract or any real concurrency.
export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { userId } = await requireContractAccessApi(id);
    await enforceRateLimit(`process:${userId}`, { limit: 20, windowMs: 60 * 60 * 1000 });

    const version = await prisma.contractVersion.findFirst({
      where: { contractId: id, isCurrent: true },
      select: { id: true },
    });
    if (!version) throw new AppError("No current version found for this contract.", 404);

    const result = await processContractVersion(version.id);
    return NextResponse.json(result);
  } catch (err) {
    return toErrorResponse(err);
  }
}
