/**
 * Tiny in-memory fixed-window rate limiter. Protects the public demo from
 * burning the owner's API budget. Per-instance only (serverless), which is fine
 * as a soft guard. The clock is injectable so the window logic is unit-testable.
 */

type Entry = { count: number; resetAt: number };
const store = new Map<string, Entry>();

export type RateResult = { allowed: boolean; remaining: number; resetInMs: number };

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now: number = Date.now(),
): RateResult {
  const existing = store.get(key);

  if (!existing || now >= existing.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, resetInMs: windowMs };
  }

  if (existing.count >= limit) {
    return { allowed: false, remaining: 0, resetInMs: existing.resetAt - now };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: limit - existing.count,
    resetInMs: existing.resetAt - now,
  };
}

/** Test-only: clear the in-memory store between cases. */
export function _resetRateLimit(): void {
  store.clear();
}

/** Best-effort client key from request headers (Vercel sets x-forwarded-for). */
export function clientKey(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  return (fwd ? fwd.split(",")[0]!.trim() : "") || "anonymous";
}
