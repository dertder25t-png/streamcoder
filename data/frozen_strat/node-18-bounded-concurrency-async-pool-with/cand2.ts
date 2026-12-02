import { AbortController, AbortSignal } from 'node:events';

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

  const results: (R | null)[] = new Array(items.length).fill(null);
  const activeWorkers: Promise<void>[] = [];
  const abortController = new AbortController();

  const handleSignal = (signal: AbortSignal): void => {
    signal.addEventListener('abort', () => {
      abortController.abort(signal.reason);
      for (const worker of activeWorkers) {
        worker.catch(() => {}); // Suppress unhandled rejections
      }
    });
  };

  if (options?.signal) {
    handleSignal(options.signal);
  }

  const workerWrapper = async (item: T, index: number): Promise<void> => {
    try {
      const result = await worker(item, index);
      results[index] = result;
    } catch (error) {
      if (error instanceof Error) {
        abortController.abort(error);
      } else {
        abortController.abort(new Error('Unknown error'));
      }
    } finally {
      const indexToRemove = activeWorkers.indexOf(workerWrapper);
      if (indexToRemove !== -1) {
        activeWorkers.splice(indexToRemove, 1);
      }
    }
  };

  for (let i = 0; i < items.length; i++) {
    activeWorkers.push(workerWrapper(items[i], i));
    if (activeWorkers.length >= concurrency) {
      await Promise.race(activeWorkers);
    }
  }

  await Promise.all(activeWorkers);

  if (abortController.signal.aborted) {
    throw abortController.signal.reason;
  }

  return results.filter((r) => r !== null) as R[];
}
