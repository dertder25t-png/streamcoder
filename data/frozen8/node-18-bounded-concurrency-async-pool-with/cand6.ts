import type { AbortSignal } from 'node:events';

type Worker<T, R> = (item: T, index: number) => Promise<R>;

export async function runTaskPool<T, R>(
  items: T[],
  concurrency: number,
  worker: Worker<T, R>,
  options?: { signal?: AbortSignal }
): Promise<R[]> {
  if (!Number.isInteger(concurrency) || concurrency < 1) {
    throw new RangeError('Concurrency must be a positive integer');
  }

  if (items.length === 0) {
    return [];
  }

  const results: R[] = Array(items.length).fill(null);
  const activeWorkers: Promise<void>[] = [];

  const workerWithSignal = async (item: T, index: number): Promise<void> => {
    try {
      const result = await worker(item, index);
      results[index] = result;
    } catch (error) {
      throw error;
    } finally {
      const workerIndex = activeWorkers.indexOf(promise);
      if (workerIndex !== -1) {
        activeWorkers.splice(workerIndex, 1);
      }
    }
  };

  for (let i = 0; i < items.length; i++) {
    const promise = workerWithSignal(items[i], i);
    activeWorkers.push(promise);

    if (activeWorkers.length >= concurrency) {
      await Promise.race(activeWorkers);

      if (options?.signal?.aborted) {
        throw new Error('Aborted');
      }
    }
  }

  await Promise.all(activeWorkers);

  return results;
}
