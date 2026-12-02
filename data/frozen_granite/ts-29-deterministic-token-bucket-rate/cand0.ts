type Clock = () => number;

export interface TokenBucketOptions {
  capacity: number;
  refillPerSecond: number;
  now: Clock;
}

export interface ConsumeResult {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
}

export function createTokenBucket({ capacity, refillPerSecond, now }: TokenBucketOptions): {
  tryConsume(cost?: number): ConsumeResult;
} {
  // Validate inputs
  if (capacity < 0) {
    throw new Error('capacity must be non-negative');
  }
  if (refillPerSecond < 0) {
    throw new Error('refillPerSecond must be non-negative');
  }

  // State
  let capacityMs = capacity; // tokens remaining
  let lastRefillMs: number | null = null;

  const nowFn = now;

  function getElapsedMs(): number {
    const nowVal = nowFn();
    if (lastRefillMs === null) return 0;
    return Math.max(0, nowVal - lastRefillMs);
  }

  function refillIfNeeded(): void {
    const nowVal = nowFn();
    if (lastRefillMs === null) {
      lastRefillMs = nowVal;
      return;
    }
    const elapsed = nowVal - lastRefillMs;
    const tokensToAdd = elapsed * refillPerSecond / 1000; // per second -> per ms
    capacityMs = Math.min(capacity, capacityMs + tokensToAdd);
    lastRefillMs = nowVal;
  }

  function tryConsume(cost?: number): ConsumeResult {
    const costVal = typeof cost === 'number' && Number.isFinite(cost) ? cost : 1;
    if (costVal <= 0) {
      // No cost means allowed, full bucket
      refillIfNeeded(); // ensure bucket is up-to-date
      return { allowed: true, remaining: capacityMs, retryAfterMs: 0 };
    }

    refillIfNeeded();

    if (capacityMs >= costVal) {
      capacityMs -= costVal;
      return { allowed: true, remaining: capacityMs, retryAfterMs: 0 };
    }

    // Insufficient tokens: do not deduct, compute retry time
    refillIfNeeded(); // bucket already up-to-date from above, but call for consistency
    const deficit = costVal - capacityMs;
    const tokensPerMs = refillPerSecond / 1000;
    // time needed to accumulate deficit tokens
    const secondsNeeded = Math.ceil(deficit / tokensPerMs);
    const retryAfterMs = Math.ceil(secondsNeeded * 1000);
    return { allowed: false, remaining: capacityMs, retryAfterMs };
  }

  const bucket = { tryConsume };
  return { tryConsume: bucket.tryConsume };
}
