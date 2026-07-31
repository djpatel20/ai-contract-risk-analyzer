-- Prisma cannot express an HNSW index on an Unsupported() column, so it is
-- tracked here by hand (matching prisma/sql-manual/vector.sql) purely so the
-- migration history reflects reality and `migrate dev`/`--create-only` stop
-- reporting it as drift. Idempotent.
CREATE INDEX IF NOT EXISTS "DocumentChunk_embedding_hnsw_cos_idx"
  ON "DocumentChunk" USING hnsw ("embedding" vector_cosine_ops)
  WITH (m = 16, ef_construction = 64);
