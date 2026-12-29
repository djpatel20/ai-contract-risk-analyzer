import { AppError } from "@/lib/errors";

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  reset: number;
}
export interface RateLimitOptions {
  limit: number;
  windowMs: number;
}

const buckets = new Map<string, number[]>();

function memoryLimit(key: string, { limit, windowMs }: RateLimitOptions): RateLimitResult {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  const success = hits.length < limit;
  if (success) hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 10_000) buckets.clear();
  return { success, remaining: Math.max(0, limit - hits.length), reset: now + windowMs };
}

/**
 * Distributed fixed-window rate limit via Upstash Redis REST API when
 * UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are set; falls back
 * to an in-process sliding window for local development.
 */
async function upstashLimit(
  key: string,
  { limit, windowMs }: RateLimitOptions,
): Promise<RateLimitResult> {
  const url = process.env.UPSTASH_REDIS_REST_URL!;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN!;
  const windowSec = Math.max(1, Math.ceil(windowMs / 1000));
  const redisKey = `rl:${key}`;

  const res = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      ["INCR", redisKey],
      ["EXPIRE", redisKey, windowSec, "NX"],
      ["TTL", redisKey],
    ]),
  });

  if (!res.ok) {
    // Fail open to memory limiter rather than breaking the request on Redis blip
    return memoryLimit(key, { limit, windowMs });
  }

  const data = (await res.json()) as Array<{ result: number }>;
  const count = Number(data[0]?.result ?? 1);
  const ttl = Number(data[2]?.result ?? windowSec);
  return {
    success: count <= limit,
    remaining: Math.max(0, limit - count),
    reset: Date.now() + Math.max(0, ttl) * 1000,
  };
}

export async function checkRateLimit(
  key: string,
  opts: RateLimitOptions,
): Promise<RateLimitResult> {
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    return upstashLimit(key, opts);
  }
  return memoryLimit(key, opts);
}

export async function enforceRateLimit(key: string, opts: RateLimitOptions): Promise<void> {
  const res = await checkRateLimit(key, opts);
  if (!res.success) {
    throw new AppError("Too many requests. Please try again later.", 429);
  }
}
