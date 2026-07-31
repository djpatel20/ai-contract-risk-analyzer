import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { toVectorLiteral, embedQuery, EMBEDDING_DIM, EMBEDDING_MODEL } from "@/lib/ai/embeddings";
import type { ChunkDraft, RetrievedChunk, RetrieveArgs } from "@/types/contract";

export interface ChunkInsert extends ChunkDraft {
  id: string;
  contractVersionId: string;
  contractId: string;
  embedding: number[];
}

/** Insert in batches of ~200 rows: keeps well under Postgres' bind-parameter
 *  ceiling and the statement stays a manageable size (1536 floats/row). */
const INSERT_BATCH_SIZE = 200;

export async function insertChunks(rows: ChunkInsert[]): Promise<number> {
  let inserted = 0;

  for (let i = 0; i < rows.length; i += INSERT_BATCH_SIZE) {
    const batch = rows.slice(i, i + INSERT_BATCH_SIZE);
    const values = batch.map(
      (r) => Prisma.sql`(
        ${r.id}::uuid, ${r.contractVersionId}::uuid, ${r.contractId}::uuid,
        ${r.chunkIndex}, ${r.content}, ${r.tokenCount},
        ${r.sectionPath}, ${r.clauseRef}, ${r.heading},
        ${r.pageStart}, ${r.pageEnd}, ${r.charStart}, ${r.charEnd},
        ${toVectorLiteral(r.embedding)}::vector,
        ${EMBEDDING_MODEL}, ${EMBEDDING_DIM}
      )`,
    );

    inserted += await prisma.$executeRaw`
      INSERT INTO "DocumentChunk" (
        "id","contractVersionId","contractId","chunkIndex","content","tokenCount",
        "sectionPath","clauseRef","heading","pageStart","pageEnd",
        "charStart","charEnd","embedding","embeddingModel","embeddingDim"
      ) VALUES ${Prisma.join(values)}
      ON CONFLICT ("contractVersionId","chunkIndex") DO UPDATE
        SET "content" = EXCLUDED."content",
            "embedding" = EXCLUDED."embedding",
            "embeddingModel" = EXCLUDED."embeddingModel",
            "embeddingDim" = EXCLUDED."embeddingDim"
    `;
  }

  return inserted;
}

export async function deleteChunks(contractVersionId: string): Promise<void> {
  await prisma.$executeRaw`DELETE FROM "DocumentChunk" WHERE "contractVersionId" = ${contractVersionId}::uuid`;
}

export async function retrieveChunks(args: RetrieveArgs): Promise<RetrievedChunk[]> {
  const { contractId, query, k = 8, minScore = 0.5, efSearch = 100, versionId } = args;

  const qVec = toVectorLiteral(await embedQuery(query));

  // hnsw.ef_search / iterative_scan are session GUCs — must share a
  // transaction with the SELECT, hence an interactive transaction.
  return prisma.$transaction(async (tx) => {
    await tx.$executeRawUnsafe(`SET LOCAL hnsw.ef_search = ${Number(efSearch)}`);
    // pgvector >= 0.8: makes filtered ANN return the full k instead of under-filling.
    await tx.$executeRawUnsafe(`SET LOCAL hnsw.iterative_scan = 'relaxed_order'`);

    const rows = await tx.$queryRaw<Array<Omit<RetrievedChunk, "score"> & { distance: number }>>`
      SELECT
        c."id"           AS "chunkId",
        c."chunkIndex",
        c."content",
        c."clauseRef",
        c."sectionPath",
        c."heading",
        c."pageStart",
        (c."embedding" <=> ${qVec}::vector) AS "distance"
      FROM "DocumentChunk" c
      JOIN "ContractVersion" v ON v."id" = c."contractVersionId"
      WHERE c."contractId" = ${contractId}::uuid
        AND (${versionId ?? null}::uuid IS NULL OR c."contractVersionId" = ${versionId ?? null}::uuid)
        AND v."isCurrent" = true
        AND c."embedding" IS NOT NULL
      ORDER BY c."embedding" <=> ${qVec}::vector
      LIMIT ${k}
    `;

    return rows
      .map((r) => ({ ...r, score: 1 - Number(r.distance) }))
      .filter((r) => r.score >= minScore);
  });
}
