import type { AbortSignal } from 'node:events';

type RetryOptions = {
  maxAttempts: number;
  baseDelayMs: number;
  shouldRetry?: (err: unknown) => boolean;
  signal?: AbortSignal;
  sleep?: (ms: number) => Promise<void>;
};

export async function retryWithBackoff(
  fn: () => Promise<void>,
  options: RetryOptions
): Promise<void> {
  const { maxAttempts, baseDelayMs, shouldRetry = () => true, signal, sleep = (ms) => new Promise(res => setTimeout(res, ms)) } = options;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await fn();
      return; // Success, exit early
    } catch (err) {
      if (!shouldRetry(err) || (signal && signal.aborted)) {
        throw err; // Stop and rethrow if should not retry or signal is aborted
      }
      if (signal && signal.aborted) {
        return; // Abort during backoff, exit early
      }
      await sleep(baseDelayMs * Math.pow(2, attempt - 1)); // Double delay between attempts
    }
  }
  throw new Error('Max attempts exceeded'); // If maxAttempts is reached without success
}
