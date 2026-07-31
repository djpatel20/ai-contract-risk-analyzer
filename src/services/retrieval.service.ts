import { retrieveChunks as retrieveChunksSql } from "@/lib/vector/sql";
import { prisma } from "@/lib/db";
import type { RetrievedChunk, RetrieveArgs, SourceRef } from "@/types/contract";

export { retrieveChunksSql as retrieveChunks };

export function buildContextBlock(
  hits: RetrievedChunk[],
  budgetChars = 24_000,
): { text: string; sources: SourceRef[] } {
  // Relevance-rank ids (sid) preserve the ANN ranking; presenting the text in
  // document order lets the model read the contract sequentially, which is
  // what makes "Clause 7 says X, but Clause 12.3 contradicts it" answers work.
  const ranked = hits.map((h, i) => ({ ...h, sid: `S${i + 1}` }));
  const ordered = [...ranked].sort((a, b) => a.chunkIndex - b.chunkIndex);

  let used = 0;
  const parts: string[] = [];
  for (const h of ordered) {
    const label = h.clauseRef ?? h.sectionPath ?? `chunk ${h.chunkIndex}`;
    const block =
      `[${h.sid}] ${label}${h.heading ? ` — ${h.heading}` : ""}` +
      `${h.pageStart ? ` (p.${h.pageStart})` : ""}\n${h.content}`;
    if (used + block.length > budgetChars) break;
    parts.push(block);
    used += block.length;
  }

  return {
    text: parts.join("\n\n---\n\n"),
    sources: ranked.map((h) => ({
      sid: h.sid,
      chunkId: h.chunkId,
      clauseRef: h.clauseRef,
      sectionPath: h.sectionPath,
      heading: h.heading,
      page: h.pageStart,
      score: h.score,
    })),
  };
}

export async function retrieveByClause(
  contractId: string,
  sectionPrefix: string,
): Promise<RetrievedChunk[]> {
  const rows = await prisma.$queryRaw<Array<RetrievedChunk & { distance: null }>>`
    SELECT c."id" AS "chunkId", c."chunkIndex", c."content", c."clauseRef",
           c."sectionPath", c."heading", c."pageStart", 1.0 AS "score"
    FROM "DocumentChunk" c
    WHERE c."contractId" = ${contractId}::uuid
      AND c."sectionPath" LIKE ${sectionPrefix + "%"}
    ORDER BY c."chunkIndex"
  `;
  return rows;
}

export type { RetrieveArgs };
