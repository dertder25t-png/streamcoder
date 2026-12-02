import { AbortController, AbortSignal } from 'node:events';

type WorkerFunction<T, R> = (item: T, index: number) => Promise<R>;

export async function runTaskPool<T, R>(
  items: T[],
  concurrency: number,
  worker: WorkerFunction<T, R>,
  options?: { signal?: AbortSignal }
): Promise<R[]> {
  if (concurrency < 1 || !Number.isInteger(concurrency)) {
    throw new RangeError('Concurrency must be a positive integer');
  }
  if (items.length === 0) {
    return [];
  }

  const results: R[] = new Array(items.length);
  const activeWorkers: Promise<unknown>[] = [];
  const controller = new AbortController();
  const signal = options?.signal ?? controller.signal;

  const workerTask = async (item: T, index: number) => {
    try {
      const result = await worker(item, index);
      results[index] = result;
      activeWorkers.splice(activeWorkers.indexOf(workerTask), 1);
      if (signal.aborted) {
        controller.abort();
      }
    } catch (error) {
      if (error instanceof Error) {
        controller.abort();
        throw error;
      } else {
        throw new Error('Unknown error');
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
  return results;
}
