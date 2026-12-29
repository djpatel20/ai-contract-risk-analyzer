import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUserApi } from "@/lib/auth-guards";
import { enforceRateLimit } from "@/lib/rate-limit";
import { createContractFromUpload } from "@/services/contract-ingest.service";
import { assertCanUploadContract } from "@/services/billing.service";
import { toErrorResponse, AppError } from "@/lib/errors";

export const runtime = "nodejs";

export async function GET() {
  try {
    const user = await requireUserApi();

    const contracts = await prisma.contract.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        counterparty: true,
        status: true,
        createdAt: true,
        versions: { select: { fileSize: true, sourceFormat: true }, where: { isCurrent: true }, take: 1 },
      },
    });

    return NextResponse.json({ contracts });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUserApi();
    await enforceRateLimit(`upload:${user.id}`, { limit: 20, windowMs: 60 * 60 * 1000 });
    await assertCanUploadContract(user.id);

    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) throw new AppError("No file provided.", 400);

    const title = formData.get("title");
    const result = await createContractFromUpload({
      userId: user.id,
      file,
      title: typeof title === "string" ? title : undefined,
    });

    return NextResponse.json(result, { status: 202 });
  } catch (err) {
    return toErrorResponse(err);
  }
}
