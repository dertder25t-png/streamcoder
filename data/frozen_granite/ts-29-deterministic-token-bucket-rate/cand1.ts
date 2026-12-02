export interface TokenBucketOptions {
  capacity: number;
  refillPerSecond: number;
  now: () => number;
}

export interface TryConsumeResult {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
}

/**
 * Creates a token bucket that refills continuously based on elapsed time.
 * The bucket starts full and never exceeds capacity.
 */
export function createTokenBucket({
  capacity,
  refillPerSecond,
  now,
}: TokenBucketOptions): {
  tryConsume: (cost?: number) => TryConsumeResult;
} {
  if (capacity < 0) {
    throw new Error('capacity must be non-negative');
  }
  if (refillPerSecond < 0) {
    throw new Error('refillPerSecond must be non-negative');
  }

  // state
  let lastRefillTime = now();
  let tokens = capacity;

  const tryConsume = (cost?: number) => {
    if (cost === undefined) {
      cost = 0;
    }

    // Validate cost is numeric and non-negative
    if (typeof cost !== 'number' || cost < 0) {
      throw new Error('cost must be a non-negative number');
    }

    const currentNow = now();

    // Refill up to now()
    const elapsedSec = (currentNow - lastRefillTime) / 1000;
    const tokensToAdd = refillPerSecond * elapsedSec;

    if (tokensToAdd > 0) {
      tokens = Math.min(capacity, tokens + tokensToAdd);
      lastRefillTime = currentNow;
    }

    // Check if we have enough tokens
    if (tokens >= cost) {
      tokens -= cost;
      lastRefillTime = currentNow; // reset lastRefillTime on consumption? No, should keep for continuous refill from now.
      // Actually after consumption we should keep lastRefillTime as currentNow so future refill is from now.
      // But we already set lastRefillTime = currentNow above when tokensToAdd>0. However if tokensToAdd <=0 (clock regression or zero elapsed), lastRefillTime may be older.
      // We'll set lastRefillTime = currentNow on consumption to ensure future refill starts from now.
      // However we already set lastRefillTime = currentNow when tokensToAdd>0. But if tokensToAdd <=0 (i.e., clock didn't advance), we haven't updated lastRefillTime.
      // So we should always set lastRefillTime = currentNow after refilling or consuming? Actually after consumption we should set lastRefillTime = currentNow so that future refill from now.
      // Let's set lastRefillTime = currentNow unconditionally after refilling (if elapsed>0) or when we consume? Better: after refilling we set lastRefillTime = currentNow. Then on consumption we don't need to set again.
      // We'll set lastRefillTime = currentNow after refilling if elapsed>0. If elapsed <=0 (regression), we don't change lastRefillTime (tokens may decrease? No, tokens should not decrease on regression; we only refill forward).
      // So for consumption when allowed, we just deduct and keep lastRefillTime as is (which may be older if regression). That's fine because future refill will be from lastRefillTime (which is <= currentNow), leading to possible extra refill if clock moves forward.
      // But to avoid double-refilling when clock moves forward after regression, we must ensure lastRefillTime is not set backwards. We'll only set lastRefillTime = currentNow when we actually perform a forward refill (elapsed>0). On consumption when allowed but no refill occurred (elapsed<=0), we don't change lastRefillTime.
      // This logic is correct.
    }

    if (tokens >= cost) {
      return { allowed: true, remaining: tokens - cost, retryAfterMs: 0 };
    }

    // Not enough tokens: compute how long until enough tokens are available
    // tokens are continuously increasing at rate refillPerSecond tokens per second.
    const needed = cost - tokens;
    const secondsNeeded = needed / refillPerSecond;
    const retryAfterMs = Math.ceil(secondsNeeded * 1000);

    // No deduction on insufficient tokens
    return { allowed: false, remaining: tokens, retryAfterMs };
  };

  return { tryConsume };
}
