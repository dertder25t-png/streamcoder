export type TokenBucketOptions = {
  capacity: number;
  refillPerSecond: number; // tokens per second
};

export type TryConsumeResult = {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
};

/**
 * Clock function that returns the current time in milliseconds.
 */
export type Clock = () => number;

/**
 * Creates a token bucket that refills based on elapsed time from the provided clock.
 *
 * @param options - The bucket configuration.
 * @param now - Clock function that returns time in ms since epoch.
 * @returns An object with a `tryConsume` method.
 */
export function createTokenBucket({ capacity, refillPerSecond }: TokenBucketOptions, now: Clock): { tryConsume(cost?: number): TryConsumeResult } {
  if (capacity < 0) {
    throw new Error('capacity must be non-negative');
  }
  if (refillPerSecond < 0) {
    throw new Error('refillPerSecond must be non-negative');
  }

  // Convert refill rate to tokens per millisecond for easier calculations.
  const refillPerMillisecond = refillPerSecond / 1000;

  // Store the last time the bucket was updated (in ms).
  let lastTime = now();

  // Current token amount, never below 0 and never above capacity.
  let tokens = capacity;

  /**
   * Attempt to consume `cost` tokens (default 1). Returns whether consumption was allowed,
   * the remaining token count after consumption (if allowed), and the retry delay in ms
   * if consumption was not allowed.
   */
  function tryConsume(cost?: number): TryConsumeResult {
    if (cost === undefined) cost = 1;
    if (cost < 0) {
      // Invalid cost; treat as not allowed and retryAfterMs = 0.
      return { allowed: false, remaining: tokens, retryAfterMs: 0 };
    }

    // Refill tokens based on elapsed time since lastTime.
    const current = now();
    const elapsed = current - lastTime;
    if (elapsed > 0) {
      const added = elapsed * refillPerMillisecond;
      tokens = Math.min(capacity, tokens + added);
      lastTime = current;
    }

    // After refilling, check if enough tokens exist.
    if (tokens >= cost) {
      tokens -= cost;
      lastTime = current; // update lastTime to now after consumption
      return { allowed: true, remaining: tokens, retryAfterMs: 0 };
    }

    // Not enough tokens. Compute how long until enough tokens are available.
    const deficit = cost - tokens;
    // Refill rate in tokens per ms.
    const rate = refillPerMillisecond;
    // Time needed to accumulate `deficit` tokens at the current rate.
    const secondsNeeded = deficit / refillPerSecond;
    const msNeeded = Math.ceil(secondsNeeded * 1000); // round up to nearest ms
    return { allowed: false, remaining: tokens, retryAfterMs: msNeeded };
  }

  return { tryConsume };
}
