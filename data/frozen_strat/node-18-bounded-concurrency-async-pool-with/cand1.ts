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

  const results = new Array<R>(items.length);
  const activeWorkers = new Set<Promise<R>>();
  const abortController = new AbortController();
  const signal = options?.signal ?? abortController.signal;

  signal.addEventListener('abort', () => {
    abortController.abort(signal.reason);
  });

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const workerPromise = worker(item, i)
      .then(result => {
        results[i] = result;
        activeWorkers.delete(workerPromise);
        if (activeWorkers.size === 0) {
          return results;
        }
      })
      .catch(error => {
        activeWorkers.delete(workerPromise);
        if (error instanceof Error) {
          abortController.abort(error);
        } else {
          abortController.abort(new Error('Unknown error'));
        }
      });

    activeWorkers.add(workerPromise);

    if (activeWorkers.size >= concurrency) {
      try {
        await Promise.race(activeWorkers);
      } catch {
        // Wait for all active workers to complete after abort
        await Promise.all(activeWorkers);
        throw abortController.signal.reason;
      }
    }
  }

  await Promise.all(activeWorkers);
  return results;
}
