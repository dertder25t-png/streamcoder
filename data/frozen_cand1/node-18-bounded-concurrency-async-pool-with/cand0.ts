// Tricky edge cases:
// - What if items is not an array?
// - What if concurrency is not a positive integer?
// - What if worker is not a function?
// - What if signal is not an AbortSignal?

// Boundary inputs:
// - Empty items array should resolve to an empty array.
// - Concurrency of 1 should process items sequentially.
// - Concurrency greater than items length should process all items concurrently.

// Cleanup requirements:
// - Ensure all workers are properly cleaned up if an error occurs or signal aborts.
// - Reject the pool promise with the first error or abort reason encountered.

import { AbortController, AbortSignal } from 'node:events';

export async function runTaskPool<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T, index: number) => Promise<R>,
  options?: { signal?: AbortSignal }
): Promise<R[]> {
  if (!Array.isArray(items)) {
    throw new TypeError('items must be an array');
  }
  if (!Number.isInteger(concurrency) || concurrency < 1) {
    throw new RangeError('concurrency must be a positive integer');
  }
  if (typeof worker !== 'function') {
    throw new TypeError('worker must be a function');
  }

  const results: R[] = new Array(items.length).fill(null);
  const activeWorkers: Promise<void>[] = [];
  const controller = new AbortController();
  const signal = options?.signal ?? controller.signal;

  const processItem = async (item: T, index: number) => {
    try {
      const result = await worker(item, index);
      results[index] = result;
    } catch (error) {
      if (error instanceof Error) {
        controller.abort(error);
      } else {
        controller.abort(new Error('Unknown error'));
      }
    } finally {
      const workerIndex = activeWorkers.indexOf(promise);
      if (workerIndex !== -1) {
        activeWorkers.splice(workerIndex, 1);
      }
    }
  };

  for (let i = 0; i < items.length; i++) {
    if (activeWorkers.length >= concurrency) {
      await Promise.race(activeWorkers);
    }
    const promise = processItem(items[i], i);
    activeWorkers.push(promise);
  }

  await Promise.race(activeWorkers);
  return results;
}
