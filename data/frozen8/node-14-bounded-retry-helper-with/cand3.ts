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
  fn: () => Promise<void>,
  options: RetryOptions
): Promise<void> {
  const { maxAttempts, baseDelayMs, shouldRetry = () => true, signal } = options;
  let attempt = 0;

  while (attempt < maxAttempts) {
    attempt++;
    try {
      await fn();
      return; // Resolves immediately on the first successful attempt
    } catch (err) {
      if (!shouldRetry(err) || (signal && signal.aborted)) {
        throw err; // Stops immediately and re-throws
      }
      if (signal) {
        signal.addEventListener('abort', () => {
          throw new Error('Operation aborted');
        });
      }
      const delay = baseDelayMs * Math.pow(2, attempt - 1);
      await sleep(delay);
    }
  }
  throw new Error('Max attempts reached');
}
