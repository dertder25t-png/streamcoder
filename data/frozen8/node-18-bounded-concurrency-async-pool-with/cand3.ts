import { AbortController, AbortSignal } from 'node:events';

type WorkerFunction<T, R> = (item: T, index: number) => Promise<R>;

interface RunTaskPoolOptions {
  signal?: AbortSignal;
}

export async function runTaskPool<T, R>(
  items: T[],
  concurrency: number,
  worker: WorkerFunction<T, R>,
  options?: RunTaskPoolOptions
): Promise<R[]> {
  if (!Number.isInteger(concurrency) || concurrency < 1) {
    throw new RangeError('Concurrency must be a positive integer');
  }

  if (items.length === 0) {
    return [];
  }

  const results: (R | Error)[] = new Array(items.length).fill(null);
  const activeWorkers: Promise<void>[] = [];
  const abortController = new AbortController();

  const handleAbort = (error: Error) => {
    abortController.abort();
    reject(error);
  };

  const reject = (error: Error) => {
    for (const worker of activeWorkers) {
      worker.catch(() => {}); // Suppress errors from already rejected workers
    }
    Promise.all(activeWorkers).then(() => {
      reject(error);
    });
  };

  const runWorker = async (item: T, index: number) => {
    try {
      const result = await worker(item, index);
      results[index] = result;
    } catch (error) {
      results[index] = error;
    } finally {
      activeWorkers.splice(activeWorkers.indexOf(workerPromise), 1);
      if (activeWorkers.length === 0) {
        resolve(results.filter((result) => result instanceof Error ? false : true) as R[]);
      }
    }
  };

  const workerPromises: Promise<void>[] = [];

  items.forEach((item, index) => {
    if (activeWorkers.length >= concurrency) {
      return;
    }

    const workerPromise = runWorker(item, index);
    workerPromises.push(workerPromise);
    activeWorkers.push(workerPromise);

    if (options?.signal?.aborted) {
      handleAbort(new Error('Aborted'));
    } else {
      options?.signal?.addEventListener('abort', () => handleAbort(new Error('Aborted')));
    }
  });

  return new Promise((resolve, reject) => {
    const rejectOnAnyError = () => {
      const firstError = results.find((result) => result instanceof Error) as Error;
      reject(firstError);
    };

    Promise.race(workerPromises)
      .then(() => {
        if (results.some((result) => result instanceof Error)) {
          rejectOnAnyError();
        } else {
          resolve(results as R[]);
        }
      })
      .catch(rejectOnAnyError);
  });
}
