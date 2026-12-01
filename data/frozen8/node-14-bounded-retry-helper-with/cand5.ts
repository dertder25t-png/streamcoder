import { AbortController, AbortSignal } from 'node:events';

interface RetryOptions {
  maxAttempts: number;
  baseDelayMs: number;
  shouldRetry?: (err: unknown) => boolean;
  signal?: AbortSignal;
  sleep?: (ms: number) => Promise<void>;
}

export async function retryWithBackoff(
  fn: () => Promise<void>,
  { maxAttempts, baseDelayMs, shouldRetry = () => true, signal = new AbortController().signal, sleep = async (ms: number) => new Promise(resolve => setTimeout(resolve, ms)) }: RetryOptions
): Promise<void> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await fn();
      return; // Success, exit the function
    } catch (err) {
      if (signal.aborted) {
        throw new Error('Operation aborted');
      }
      if (!shouldRetry(err)) {
        throw err; // Re-throw the error if it should not be retried
      }
      if (attempt < maxAttempts) {
        const delay = baseDelayMs * Math.pow(2, attempt - 1);
        await sleep(delay); // Wait before retrying
      }
    }
  }
  throw new Error('Max attempts reached');
}
