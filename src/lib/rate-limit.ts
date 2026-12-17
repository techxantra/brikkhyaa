import "server-only";

/**
 * Sliding-window rate limiter kept in memory. Good for a single server or a
 * warm serverless instance; for strict limits across many instances, swap
 * this for a shared store (e.g. Upstash Redis) with the same interface.
 */
const buckets = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const recent = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);

  if (recent.length >= limit) {
    buckets.set(key, recent);
    const retryAfter = Math.ceil((windowMs - (now - recent[0])) / 1000);
    return { ok: false as const, retryAfter };
  }

  recent.push(now);
  buckets.set(key, recent);

  // Occasionally drop stale keys so memory stays bounded.
  if (buckets.size > 5000) {
    for (const [k, times] of buckets) {
      if (times.every((t) => now - t >= windowMs)) buckets.delete(k);
    }
  }
  return { ok: true as const, remaining: limit - recent.length };
}
