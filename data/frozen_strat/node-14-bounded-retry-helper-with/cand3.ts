import { AbortController, AbortSignal } from 'node:events';

interface RetryOptions {
  maxAttempts: number;
  baseDelayMs: number;
  shouldRetry?: (err: unknown) => boolean;
  signal?: AbortSignal;
}

async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function retryWithBackoff(
  fn: () => Promise<unknown>,
  options: RetryOptions
): Promise<unknown> {
  const { maxAttempts, baseDelayMs, shouldRetry, signal } = options;

  if (!Number.isInteger(maxAttempts) || maxAttempts <= 0) {
    throw new Error('maxAttempts must be a positive integer');
  }
  if (typeof baseDelayMs !== 'number' || baseDelayMs <= 0) {
    throw new Error('baseDelayMs must be a positive number');
  }
  if (signal && !(signal instanceof AbortSignal)) {
    throw new Error('signal must be an instance of AbortSignal');
  }

  let attempt = 1;
  const controller = new AbortController();

  while (attempt <= maxAttempts) {
    if (signal?.aborted) {
      controller.abort();
      throw new Error('Operation aborted');
    }

    try {
      return await fn();
    } catch (error) {
      if (signal?.aborted) {
        controller.abort();
        throw new Error('Operation aborted');
      }

      if (shouldRetry && !shouldRetry(error)) {
        throw error;
      }

      if (attempt < maxAttempts) {
        const delay = baseDelayMs * Math.pow(2, attempt - 1);
        await sleep(delay);
        attempt++;
      } else {
        throw error;
      }
    }
  }
}
