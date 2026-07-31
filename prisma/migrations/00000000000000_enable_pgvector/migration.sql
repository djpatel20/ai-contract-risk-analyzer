-- Hand-written, ordered before all other migrations so the pgvector type is
-- available when the shadow database (used by `migrate dev`/`--create-only`)
-- replays migration history from scratch. Idempotent.
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
