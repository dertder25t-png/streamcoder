import { AbortSignal } from 'node:events';

export async function retryWithBackoff(
  fn: () => Promise<unknown>,
  options: {
    maxAttempts: number;
    baseDelayMs: number;
    shouldRetry?: (err: unknown) => boolean;
    signal?: AbortSignal;
  },
  sleep: (ms: number) => Promise<void> = async (ms: number) => {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
): Promise<unknown> {
  const { maxAttempts, baseDelayMs, shouldRetry = () => true, signal } = options;
  let attempt = 1;

  while (attempt <= maxAttempts) {
    try {
      return await fn();
    } catch (error: unknown) {
      if (signal?.aborted) {
        throw new Error('Operation aborted');
      }
      if (!shouldRetry(error)) {
        throw error;
      }
      await sleep(baseDelayMs * Math.pow(2, attempt - 1));
      attempt++;
    }
  }

  throw new Error('Max attempts reached');
}
