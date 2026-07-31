-- Idempotent vector DDL. Prisma cannot express HNSW indexes or manage the
-- pgvector extension without taking over migration drift detection, so this
-- file is applied by hand (npm run db:vector) after every `prisma migrate
-- deploy`. Safe to re-run any number of times.

CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pg_trgm; -- for hybrid/keyword search later

-- 1536 dims: within pgvector's 2000-dim HNSW limit for the `vector` type.
ALTER TABLE "DocumentChunk"
  ADD COLUMN IF NOT EXISTS "embedding" vector(1536);

-- Cosine HNSW. m = graph degree, ef_construction = build-time candidate list.
CREATE INDEX IF NOT EXISTS "DocumentChunk_embedding_hnsw_cos_idx"
  ON "DocumentChunk" USING hnsw ("embedding" vector_cosine_ops)
  WITH (m = 16, ef_construction = 64);
