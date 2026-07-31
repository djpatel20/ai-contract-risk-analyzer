import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/db";
import { embedChunks } from "@/lib/ai/embeddings";
import { insertChunks, type ChunkInsert } from "@/lib/vector/sql";
import type { ChunkDraft } from "@/types/contract";

export async function embedAndStoreChunks(
  versionId: string,
  drafts: ChunkDraft[],
): Promise<{ inserted: number; tokens: number }> {
  if (drafts.length === 0) {
    await prisma.contractVersion.update({ where: { id: versionId }, data: { embeddedAt: new Date() } });
    return { inserted: 0, tokens: 0 };
  }

  const version = await prisma.contractVersion.findUniqueOrThrow({
    where: { id: versionId },
    select: { contractId: true },
  });

  const embeddings = await embedChunks(drafts.map((d) => d.content));
  const tokens = drafts.reduce((sum, d) => sum + d.tokenCount, 0);

  const rows: ChunkInsert[] = drafts.map((draft, i) => ({
    ...draft,
    id: randomUUID(),
    contractVersionId: versionId,
    contractId: version.contractId,
    embedding: embeddings[i],
  }));

  const inserted = await insertChunks(rows);

  await prisma.contractVersion.update({
    where: { id: versionId },
    data: { embeddedAt: new Date() },
  });

  return { inserted, tokens };
}
