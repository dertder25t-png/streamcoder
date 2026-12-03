import { AbortSignal } from 'node:events';

interface RetryOptions {
  maxAttempts: number;
  baseDelayMs: number;
  shouldRetry?: (err: unknown) => boolean;
  signal?: AbortSignal;
}

async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options: RetryOptions
): Promise<T> {
  const { maxAttempts, baseDelayMs, shouldRetry = () => true, signal } = options;

  if (maxAttempts <= 0 || baseDelayMs < 0) {
    throw new Error('Invalid arguments: maxAttempts must be positive and baseDelayMs must be non-negative');
  }

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (signal?.aborted) {
        throw new Error('Operation aborted');
      }

      if (!shouldRetry(error)) {
        throw error;
      }

      if (attempt < maxAttempts) {
        const delay = baseDelayMs * Math.pow(2, attempt - 1);
        await sleep(delay);
      }
    }
  }

  throw new Error('Max attempts exhausted');
}
