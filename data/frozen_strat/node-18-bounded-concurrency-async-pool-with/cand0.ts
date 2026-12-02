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

  const results: (R | null)[] = new Array(items.length).fill(null);
  const activeWorkers: Promise<void>[] = [];
  const controller = new AbortController();
  const signal = options?.signal ?? controller.signal;

  const workerTask = async (item: T, index: number) => {
    try {
      results[index] = await worker(item, index);
    } catch (error) {
      if (error instanceof Error) {
        controller.abort(error);
      } else {
        controller.abort(new Error('Unknown error'));
      }
    } finally {
      const workerIndex = activeWorkers.indexOf(workerTask);
      if (workerIndex !== -1) {
        activeWorkers.splice(workerIndex, 1);
      }
    }
  };

  for (let i = 0; i < items.length; i++) {
    if (activeWorkers.length >= concurrency) {
      await Promise.race(activeWorkers);
    }
    activeWorkers.push(workerTask(items[i], i));
  }

  await Promise.all(activeWorkers);

  if (signal.aborted) {
    throw signal.reason;
  }

  return results.filter((result) => result !== null) as R[];
}
