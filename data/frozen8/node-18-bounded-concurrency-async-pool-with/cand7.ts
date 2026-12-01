import { AbortController, AbortSignal } from 'node:events';

interface RunTaskPoolOptions {
  signal?: AbortSignal;
}

export async function runTaskPool<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T, index: number) => Promise<R>,
  options?: RunTaskPoolOptions
): Promise<R[]> {
  if (concurrency < 1 || !Number.isInteger(concurrency)) {
    throw new RangeError('Concurrency must be a positive integer');
  }
  if (items.length === 0) {
    return [];
  }

  const results: (R | null)[] = new Array(items.length).fill(null);
  const activeWorkers = new Set<Promise<R>>();
  const abortController = new AbortController();

  const workerTask = async (item: T, index: number) => {
    try {
      results[index] = await worker(item, index);
    } catch (error) {
      results[index] = null;
      if (options?.signal?.aborted) {
        abortController.abort();
      }
      throw error;
    } finally {
      activeWorkers.delete(workerTask);
      if (activeWorkers.size < concurrency && items.some((_, i) => results[i] === null)) {
        startNextWorker();
      }
    }
  };

  const startNextWorker = () => {
    for (let i = 0; i < items.length; i++) {
      if (results[i] === null && activeWorkers.size < concurrency) {
        const promise = workerTask(items[i], i);
        activeWorkers.add(promise);
        if (options?.signal?.aborted) {
          abortController.abort();
        }
      }
    }
  };

  options?.signal?.addEventListener('abort', () => {
    abortController.abort();
  });

  try {
    startNextWorker();
    await Promise.all(activeWorkers);
  } catch (error) {
    throw error;
  }

  return results.filter(result => result !== null) as R[];
}
