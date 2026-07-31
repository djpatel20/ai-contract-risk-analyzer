export interface RateLimitResult {
  success: boolean;
  remaining: number;
  reset: number;
}
export interface RateLimitOptions {
  limit: number;
  windowMs: number;
}

// Sliding window, in-process. Dev/single-instance ONLY: on multiple lambda
// instances the effective limit is `limit * instances` and resets on cold
// start. This is a speed bump, not a production control — swap to Upstash
// (see upstashLimit below) before launch.
const buckets = new Map<string, number[]>();

function memoryLimit(key: string, { limit, windowMs }: RateLimitOptions): RateLimitResult {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  const success = hits.length < limit;
  if (success) hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 10_000) buckets.clear(); // crude unbounded-growth guard
  return { success, remaining: Math.max(0, limit - hits.length), reset: now + windowMs };
}

// Post-MVP: install @upstash/ratelimit + @upstash/redis and branch here on
// UPSTASH_REDIS_REST_URL, mirroring the same RateLimitResult shape so no
// call site changes.
export async function checkRateLimit(
  key: string,
  opts: RateLimitOptions,
): Promise<RateLimitResult> {
  return memoryLimit(key, opts);
}
