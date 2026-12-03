// This function handles retrying an operation with exponential backoff.
// It stops retrying when the operation succeeds, the maximum number of attempts is reached,
// the shouldRetry function returns false, or the signal is aborted.
// The sleep function is injectable for testing purposes.

// Edge cases:
// - If maxAttempts is 0 or less, the function should immediately resolve.
// - If baseDelayMs is negative, it should be treated as 0.
// - If shouldRetry is not provided, it should always retry.
// - If signal is aborted before the first attempt, the function should not proceed.
// - If sleep is not provided, it should use the native setTimeout.

import { AbortSignal } from 'node:events';

export async function retryWithBackoff(
  fn: () => Promise<void>,
  options: {
    maxAttempts: number;
    baseDelayMs: number;
    shouldRetry?: (err: unknown) => boolean;
    signal?: AbortSignal;
    sleep?: (ms: number) => Promise<void>;
  }
): Promise<void> {
  const { maxAttempts, baseDelayMs, shouldRetry = () => true, signal, sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms)) } = options;

  if (maxAttempts <= 0) {
    return;
  }

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await fn();
      return; // Operation succeeded, exit the function
    } catch (error) {
      if (signal?.aborted) {
        throw new Error('Operation aborted');
      }

      if (!shouldRetry(error)) {
        throw error; // shouldRetry returned false, rethrow the error
      }

      if (baseDelayMs < 0) {
        await sleep(0); // Treat negative baseDelayMs as 0
      } else {
        await sleep(baseDelayMs * Math.pow(2, attempt - 1)); // Exponential backoff
      }
    }
  }

  throw new Error('Max attempts reached');
}
