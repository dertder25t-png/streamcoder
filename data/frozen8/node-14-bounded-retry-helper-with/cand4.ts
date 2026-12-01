import { AbortController, AbortSignal } from 'node:events';

export type RetryOptions = {
  maxAttempts: number;
  baseDelayMs: number;
  shouldRetry?: (err: unknown) => boolean;
  signal?: AbortSignal;
  sleep?: (ms: number) => Promise<void>;
};

export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options: RetryOptions
): Promise<T> {
  const {
    maxAttempts,
    baseDelayMs,
    shouldRetry = () => true,
    signal,
    sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))
  } = options;

  const controller = new AbortController();
  const abortSignal = signal ?? controller.signal;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (!shouldRetry(err) || abortSignal.aborted) {
        throw err;
      }

      if (abortSignal.aborted) {
        controller.abort();
        throw new Error('Operation aborted');
      }

      await sleep(baseDelayMs * Math.pow(2, attempt - 1));
    }
  }

  throw new Error('Max attempts reached');
}
