import { AbortController, AbortSignal } from 'node:events';

interface RetryOptions {
  maxAttempts: number;
  baseDelayMs: number;
  shouldRetry?: (err: unknown) => boolean;
  signal?: AbortSignal;
  sleep?: (ms: number) => Promise<void>;
}

async function retryWithBackoff(
  fn: () => Promise<unknown>,
  options: RetryOptions
): Promise<unknown> {
  const { maxAttempts, baseDelayMs, shouldRetry = () => true, signal, sleep = async (ms: number) => new Promise(resolve => setTimeout(resolve, ms)) } = options;
  let attempt = 0;

  const controller = new AbortController();
  const abortSignal = signal ?? controller.signal;

  try {
    while (attempt < maxAttempts) {
      attempt++;
      try {
        return await fn();
      } catch (err) {
        if (!shouldRetry(err) || abortSignal.aborted) {
          throw err;
        }
        const delay = baseDelayMs * Math.pow(2, attempt - 1);
        await sleep(delay);
      }
    }
    throw new Error('Max attempts reached');
  } catch (err) {
    if (abortSignal.aborted) {
      controller.abort();
    }
    throw err;
  }
}

export { retryWithBackoff };
