// This function manages a pool of concurrent workers, ensuring that at most `concurrency` workers
// are active at any given time. It handles the order of results, aborting the pool on error or
// when the signal is aborted. Invalid concurrency values are handled synchronously.

// Edge cases:
// - Concurrency < 1 or non-integer should throw synchronously.
// - Empty items array should resolve to an empty array.
// - Aborting the signal or worker rejection should stop further processing and reject the pool.

import { AbortController, AbortSignal } from 'node:events';

export async function runTaskPool<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T, index: number) => Promise<R>,
  options?: { signal?: AbortSignal }
): Promise<R[]> {
  if (!Number.isInteger(concurrency) || concurrency < 1) {
    throw new RangeError('Concurrency must be a positive integer');
  }

  if (items.length === 0) {
    return [];
  }

  const results: R[] = new Array(items.length);
  const activeWorkers: Promise<R>[] = [];
  const controller = new AbortController();
  const { signal } = options ?? { signal: controller.signal };

  signal.addEventListener('abort', () => {
    controller.abort();
  }, { once: true });

  const executeWorker = async (item: T, index: number) => {
    try {
      const result = await worker(item, index);
      results[index] = result;
      const workerIndex = activeWorkers.findIndex(p => p === Promise.resolve(result));
      if (workerIndex !== -1) {
        activeWorkers.splice(workerIndex, 1);
      }

      if (activeWorkers.length < concurrency && items.length > index + 1) {
        executeWorker(items[index + 1], index + 1);
      }
    } catch (error) {
      if (error instanceof Error) {
        controller.abort();
        throw error;
      } else {
        throw new Error('Unknown error in worker');
      }
    }
  };

  for (let i = 0; i < concurrency && i < items.length; i++) {
    executeWorker(items[i], i);
    activeWorkers.push(Promise.resolve(results[i]));
  }

  await Promise.allSettled(activeWorkers);

  if (signal.aborted) {
    throw new Error('Aborted');
  }

  return results;
}
