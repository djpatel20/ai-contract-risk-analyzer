import { createHash } from "node:crypto";
import { prisma } from "@/lib/db";
import { putObject } from "@/lib/storage/blob";
import { extractVersionText } from "@/services/extraction.service";
import { chunkVersion } from "@/services/chunking.service";
import { embedAndStoreChunks } from "@/services/embedding.service";
import { NeedsOcrError, PasswordProtectedError } from "@/lib/extract";
import { ALLOWED_MIME_TYPES, MAX_FILE_SIZE_BYTES } from "@/lib/validations/contract";
import { AppError } from "@/lib/errors";
import type { ContractStatus, SourceFormat } from "@prisma/client";

export class UnsupportedFileTypeError extends AppError {
  constructor() {
    super("Only PDF and DOCX files are supported.", 400);
  }
}

export class FileTooLargeError extends AppError {
  constructor() {
    super(`File exceeds the ${MAX_FILE_SIZE_BYTES / (1024 * 1024)}MB limit.`, 400);
  }
}

function mimeToFormat(mimeType: string): SourceFormat {
  if (mimeType === "application/pdf") return "PDF";
  if (mimeType === ALLOWED_MIME_TYPES[1]) return "DOCX";
  throw new UnsupportedFileTypeError();
}

export async function createContractFromUpload(input: {
  userId: string;
  file: File;
  title?: string;
}): Promise<{ contractId: string; versionId: string; deduped: boolean }> {
  const { userId, file } = input;

  if (!ALLOWED_MIME_TYPES.includes(file.type as (typeof ALLOWED_MIME_TYPES)[number])) {
    throw new UnsupportedFileTypeError();
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new FileTooLargeError();
  }

  const sourceFormat = mimeToFormat(file.type);
  const bytes = Buffer.from(await file.arrayBuffer());
  const contentHash = createHash("sha256").update(bytes).digest("hex");

  const existing = await prisma.contractVersion.findFirst({
    where: { contentHash, contract: { userId } },
    select: { contractId: true, id: true },
  });
  if (existing) {
    return { contractId: existing.contractId, versionId: existing.id, deduped: true };
  }

  const title = input.title?.trim() || file.name.replace(/\.(pdf|docx)$/i, "");
  const storageKey = `${userId}/${contentHash}-${file.name}`;
  await putObject(storageKey, bytes);

  const contract = await prisma.contract.create({
    data: {
      userId,
      title,
      status: "UPLOADED",
      versions: {
        create: {
          versionNumber: 1,
          isCurrent: true,
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.type,
          sourceFormat,
          storageKey,
          contentHash,
        },
      },
    },
    select: { id: true, versions: { select: { id: true } } },
  });

  return { contractId: contract.id, versionId: contract.versions[0].id, deduped: false };
}

async function setStatus(contractId: string, status: ContractStatus, errorMessage?: string) {
  await prisma.contract.update({ where: { id: contractId }, data: { status, errorMessage: errorMessage ?? null } });
}

/** Orchestrator. Idempotent per (versionId, embeddingModel) via the upsert in
 *  insertChunks. Advances Contract.status through EXTRACTING -> CHUNKING ->
 *  EMBEDDING -> READY, stamping each stage's timestamp so a retry resumes
 *  rather than redoes (each stage service checks/sets its own timestamp). */
export async function processContractVersion(versionId: string): Promise<{
  status: ContractStatus;
  chunkCount: number;
  tokensEmbedded: number;
  durationMs: number;
}> {
  const start = Date.now();
  const version = await prisma.contractVersion.findUniqueOrThrow({
    where: { id: versionId },
    select: { contractId: true },
  });
  const { contractId } = version;

  try {
    await setStatus(contractId, "EXTRACTING");
    await extractVersionText(versionId);

    await setStatus(contractId, "CHUNKING");
    const drafts = await chunkVersion(versionId);

    await setStatus(contractId, "EMBEDDING");
    const { tokens } = await embedAndStoreChunks(versionId, drafts);

    await setStatus(contractId, "READY");
    return { status: "READY", chunkCount: drafts.length, tokensEmbedded: tokens, durationMs: Date.now() - start };
  } catch (err) {
    if (err instanceof NeedsOcrError) {
      await setStatus(contractId, "NEEDS_OCR", err.message);
      return { status: "NEEDS_OCR", chunkCount: 0, tokensEmbedded: 0, durationMs: Date.now() - start };
    }
    if (err instanceof PasswordProtectedError) {
      await setStatus(contractId, "FAILED", err.message);
      return { status: "FAILED", chunkCount: 0, tokensEmbedded: 0, durationMs: Date.now() - start };
    }
    const message = err instanceof Error ? err.message : "Unknown processing error.";
    await setStatus(contractId, "FAILED", message);
    throw err;
  }
}
