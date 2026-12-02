import { AbortController, AbortSignal } from 'node:events';

interface RetryOptions {
  maxAttempts: number;
  baseDelayMs: number;
  shouldRetry?: (err: unknown) => boolean;
  signal?: AbortSignal;
}

export async function retryWithBackoff(fn: () => Promise<void>, options: RetryOptions): Promise<void> {
  const { maxAttempts, baseDelayMs, shouldRetry = () => true, signal } = options;
  const controller = new AbortController();
  const abortSignal = signal || controller.signal;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await fn();
      return; // Success, exit the function
    } catch (error) {
      if (abortSignal.aborted) {
        controller.abort(); // Ensure the controller is aborted if the signal is aborted
        throw error; // Rethrow the error to stop further attempts
      }

      if (!shouldRetry(error)) {
        throw error; // Stop retrying if shouldRetry returns false
      }

      const delayMs = baseDelayMs * Math.pow(2, attempt - 1);
      await new Promise(resolve => {
        const timeoutId = setTimeout(resolve, delayMs);
        abortSignal.addEventListener('abort', () => {
          clearTimeout(timeoutId);
          controller.abort(); // Abort the controller if the signal is aborted
          reject(error); // Reject the promise to stop further attempts
        }, { once: true });
      });
    }
  }

  throw new Error('Max attempts reached'); // Reaching this line means maxAttempts was reached without success
}
