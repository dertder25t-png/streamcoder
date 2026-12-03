// Tricky edge cases:
// - What if maxAttempts is 1? Should it retry or not?
// - How should the function handle if shouldRetry is not provided?
// - What if the signal is aborted before the first attempt?
// - How should the function behave if sleep is not provided?

// Boundary inputs:
// - maxAttempts: 1, 0, negative, or a large number
// - baseDelayMs: 0, negative, or a large number
// - shouldRetry: undefined, always returns true, always returns false
// - signal: undefined, already aborted

// Cleanup requirements:
// - Abort any ongoing sleep if the signal is aborted
// - Ensure that the function does not retry after the signal is aborted
// - Handle any errors thrown by the provided function

import { AbortController, AbortSignal } from 'node:events';

export interface RetryOptions {
  maxAttempts: number;
  baseDelayMs: number;
  shouldRetry?: (err: unknown) => boolean;
  signal?: AbortSignal;
}

export async function retryWithBackoff(
  fn: () => Promise<void>,
  options: RetryOptions,
  sleep: (ms: number) => Promise<void> = async (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms))
): Promise<void> {
  const { maxAttempts, baseDelayMs, shouldRetry = () => true, signal } = options;
  const abortController = new AbortController();

  if (signal?.aborted) {
    throw new Error('The operation was aborted');
  }

  signal?.addEventListener('abort', () => {
    abortController.abort();
  }, { once: true });

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (signal?.aborted) {
        throw new Error('The operation was aborted');
      }

      if (!shouldRetry(error)) {
        throw error;
      }

      const delay = baseDelayMs * Math.pow(2, attempt - 1);
      await sleep(delay);

      if (signal?.aborted) {
        throw new Error('The operation was aborted');
      }
    }
  }

  throw new Error('Max attempts reached without success');
}
