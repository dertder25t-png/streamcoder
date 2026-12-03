// Tricky edge cases:
// - maxAttempts should be a positive integer
// - baseDelayMs should be a positive number
// - shouldRetry should return a boolean or undefined
// - signal should be an instance of AbortSignal or undefined

// Boundary inputs:
// - maxAttempts = 1 should not retry
// - baseDelayMs = 0 should not delay
// - shouldRetry is undefined should retry on all errors

// Cleanup requirements:
// - Ensure the sleep function is cleared if the signal is aborted

import type { AbortSignal } from 'node:events';

export async function retryWithBackoff(
  fn: () => Promise<void>,
  options: {
    maxAttempts: number;
    baseDelayMs: number;
    shouldRetry?: (err: unknown) => boolean;
    signal?: AbortSignal;
  },
  sleep: (ms: number) => Promise<void> = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms))
): Promise<void> {
  const { maxAttempts, baseDelayMs, shouldRetry, signal } = options;

  if (!Number.isInteger(maxAttempts) || maxAttempts <= 0) {
    throw new Error('maxAttempts must be a positive integer');
  }

  if (baseDelayMs <= 0) {
    throw new Error('baseDelayMs must be a positive number');
  }

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await fn();
      return;
    } catch (error) {
      if (signal?.aborted) {
        throw new Error('Operation aborted');
      }

      if (shouldRetry && !shouldRetry(error)) {
        throw error;
      }

      if (attempt < maxAttempts) {
        await sleep(baseDelayMs * 2 ** (attempt - 1));
      }
    }
  }

  throw new Error('Max attempts reached');
}
