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
  sleep: (ms: number) => Promise<void> = async (ms) => new Promise((resolve) => setTimeout(resolve, ms))
): Promise<void> {
  const { maxAttempts, baseDelayMs, shouldRetry = () => true, signal } = options;
  let attempt = 1;

  const controller = new AbortController();
  const abortSignal = signal ?? controller.signal;

  try {
    while (attempt <= maxAttempts) {
      try {
        await fn();
        return; // Success, exit immediately
      } catch (error) {
        if (abortSignal.aborted) {
          throw new Error('Operation aborted');
        }

        if (!shouldRetry(error)) {
          throw error;
        }

        const delay = baseDelayMs * Math.pow(2, attempt - 1);
        await sleep(delay);
        attempt++;
      }
    }
    throw new Error('Max attempts reached');
  } catch (error) {
    if (error instanceof Error) {
      console.error(`Operation failed: ${error.name} - ${error.message}`);
    } else {
      console.error('Operation failed with unknown error');
    }
    throw error;
  } finally {
    controller.abort();
  }
}
