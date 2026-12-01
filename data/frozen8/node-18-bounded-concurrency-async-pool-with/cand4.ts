import { AbortController } from 'node:events';

export async function runTaskPool<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T, index: number) => Promise<R>,
  options?: { signal?: AbortSignal }
): Promise<R[]> {
  if (!Number.isInteger(concurrency) || concurrency < 1) {
    throw new RangeError('Concurrency must be an integer greater than 0');
  }

  if (items.length === 0) {
    return [];
  }

  const results = new Array<R>(items.length);
  const activeWorkers = new Set<Promise<R>>();
  const abortController = new AbortController();
  const { signal } = options || {};

  if (signal) {
    signal.addEventListener('abort', () => {
      abortController.abort(signal.reason);
    }, { once: true });
  }

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const workerPromise = worker(item, i)
      .then(result => {
        results[i] = result;
      })
      .catch(error => {
        if (signal?.aborted) {
          throw new Error(signal.reason);
        }
        throw error;
      })
      .finally(() => {
        activeWorkers.delete(workerPromise);
      });

    activeWorkers.add(workerPromise);

    if (activeWorkers.size >= concurrency) {
      await Promise.race(activeWorkers);
    }

    if (signal?.aborted) {
      throw new Error(signal.reason);
    }
  }

  await Promise.all(activeWorkers);

  return results;
}
