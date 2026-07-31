import { google } from "@ai-sdk/google";
import { embed, embedMany } from "ai";

export const EMBEDDING_MODEL = "gemini-embedding-001" as const;
export const EMBEDDING_DIM = 1536 as const;

const model = google.textEmbedding(EMBEDDING_MODEL);

/** gemini-embedding-001 does NOT normalize when outputDimensionality != 3072. */
function l2Normalize(v: number[]): number[] {
  let sumSquares = 0;
  for (const x of v) sumSquares += x * x;
  const norm = Math.sqrt(sumSquares);
  return norm === 0 ? v : v.map((x) => x / norm);
}

export function toVectorLiteral(v: number[]): string {
  return `[${v.join(",")}]`;
}

const MAX_BATCH = 32;

export async function embedChunks(texts: string[]): Promise<number[][]> {
  const out: number[][] = [];
  for (let i = 0; i < texts.length; i += MAX_BATCH) {
    const { embeddings } = await embedMany({
      model,
      values: texts.slice(i, i + MAX_BATCH),
      maxParallelCalls: 4,
      maxRetries: 3,
      providerOptions: {
        google: { outputDimensionality: EMBEDDING_DIM, taskType: "RETRIEVAL_DOCUMENT" },
      },
    });
    for (const e of embeddings) {
      if (e.length !== EMBEDDING_DIM) {
        throw new Error(`Expected ${EMBEDDING_DIM}-dim embedding, got ${e.length}`);
      }
    }
    out.push(...embeddings.map(l2Normalize));
  }
  return out;
}

export async function embedQuery(text: string): Promise<number[]> {
  const { embedding } = await embed({
    model,
    value: text,
    providerOptions: {
      google: { outputDimensionality: EMBEDDING_DIM, taskType: "RETRIEVAL_QUERY" },
    },
  });
  if (embedding.length !== EMBEDDING_DIM) {
    throw new Error(`Expected ${EMBEDDING_DIM}-dim embedding, got ${embedding.length}`);
  }
  return l2Normalize(embedding);
}
