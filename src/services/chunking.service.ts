import { prisma } from "@/lib/db";
import { chunkContract } from "@/lib/chunking/legal-splitter";
import type { ChunkDraft } from "@/types/contract";

export async function chunkVersion(versionId: string): Promise<ChunkDraft[]> {
  const version = await prisma.contractVersion.findUniqueOrThrow({
    where: { id: versionId },
    select: { extractedText: true, pageOffsets: true },
  });

  if (!version.extractedText) {
    throw new Error(`ContractVersion ${versionId} has no extracted text to chunk.`);
  }

  const pageOffsets = (version.pageOffsets as number[] | null) ?? [];
  const drafts = await chunkContract(version.extractedText, pageOffsets);

  await prisma.contractVersion.update({
    where: { id: versionId },
    data: { chunkedAt: new Date() },
  });

  return drafts;
}
