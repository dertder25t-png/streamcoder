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

  const results: (R | Error)[] = new Array(items.length);
  const inFlight: Promise<void>[] = [];

  const abortHandler = (error: Error) => {
    inFlight.forEach(p => p.catch(() => {})); // Ignore already rejected promises
    Promise.reject(error);
  };

  const workerWrapper = async (item: T, index: number) => {
    try {
      const result = await worker(item, index);
      results[index] = result;
    } catch (error) {
      results[index] = error;
    } finally {
      inFlight.splice(inFlight.indexOf(Promise.resolve()), 1);
      if (options?.signal?.aborted) {
        abortHandler(new Error('Task pool aborted'));
      }
      if (inFlight.length < concurrency && items.length > results.filter(r => r instanceof Error).length) {
        const nextItem = items.find((_, i) => results[i] === undefined);
        if (nextItem) {
          inFlight.push(workerWrapper(nextItem, items.indexOf(nextItem)));
        }
      }
    }
  };

  if (options?.signal?.aborted) {
    abortHandler(new Error('Task pool aborted'));
  }

  for (let i = 0; i < Math.min(concurrency, items.length); i++) {
    inFlight.push(workerWrapper(items[i], i));
  }

  await Promise.all(inFlight);

  return results.filter(r => !(r instanceof Error)) as R[];
}
