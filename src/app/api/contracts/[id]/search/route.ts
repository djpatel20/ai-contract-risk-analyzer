import { NextResponse } from "next/server";
import { requireContractAccessApi } from "@/lib/auth-guards";
import { enforceRateLimit } from "@/lib/rate-limit";
import { retrieveChunks } from "@/services/retrieval.service";
import { searchSchema } from "@/lib/validations/contract";
import { toErrorResponse } from "@/lib/errors";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { userId } = await requireContractAccessApi(id);
    await enforceRateLimit(`search:${userId}`, { limit: 60, windowMs: 60 * 1000 });

    const body = searchSchema.parse(await req.json());
    const hits = await retrieveChunks({
      contractId: id,
      query: body.query,
      k: body.k ?? 10,
      minScore: 0.4,
    });

    return NextResponse.json({ results: hits });
  } catch (err) {
    return toErrorResponse(err);
  }
}
