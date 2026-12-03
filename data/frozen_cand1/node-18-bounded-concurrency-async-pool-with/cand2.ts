// Tricky edge cases:
// - If concurrency is less than 1 or not an integer, throw a RangeError synchronously.
// - If items array is empty, resolve to an empty array.
// - If a worker rejects or if the signal aborts, no further queued items are started, and the pool rejects with the triggering error or abort reason.
// - Ensure the returned array aligns index-for-index with items regardless of completion order.

import { AbortSignal } from 'node:events';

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

  const results: (R | null)[] = new Array(items.length).fill(null);
  const activeWorkers: Promise<any>[] = [];
  const signal = options?.signal;

  for (let i = 0; i < items.length; i++) {
    if (signal?.aborted) {
      throw new Error('Task pool aborted');
    }

    const workerPromise = worker(items[i], i)
      .then(result => {
        results[i] = result;
        const index = activeWorkers.indexOf(workerPromise);
        if (index !== -1) {
          activeWorkers.splice(index, 1);
        }
      })
      .catch(error => {
        results[i] = error;
        const index = activeWorkers.indexOf(workerPromise);
        if (index !== -1) {
          activeWorkers.splice(index, 1);
        }
        if (error instanceof Error) {
          throw error;
        } else {
          throw new Error('Unknown error');
        }
      });

    activeWorkers.push(workerPromise);

    if (activeWorkers.length >= concurrency) {
      await Promise.race(activeWorkers);
    }
  }

  while (activeWorkers.length > 0) {
    await Promise.race(activeWorkers);
  }

  return results.filter(result => result !== null) as R[];
}
