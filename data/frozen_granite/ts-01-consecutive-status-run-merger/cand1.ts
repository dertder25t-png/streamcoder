export type Run<T extends string> = {
  status: T;
  start: number;
  end: number;
  count: number;
};

export function collapseStatusLog<T extends string>(
  entries: Array<{ timestamp: number; status: T }>
): Array<Run<T>> {
  if (entries.length === 0) {
    return [];
  }

  const result: Array<Run<T>> = [];
  let currentRun: Run<T> | undefined = undefined;

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const { timestamp, status } = entry;

    // Narrow entry.status from T to match current run's status if currentRun exists
    if (currentRun !== undefined) {
      if (status === currentRun.status) {
        // Continue the current run
        currentRun.end = timestamp;
        currentRun.count += 1;
        continue;
      } else {
        // Finalize current run and start a new one
        result.push(currentRun!);
        currentRun = {
          status,
          start: timestamp,
          end: timestamp,
          count: 1,
        };
      }
    } else {
      // First entry, initialize currentRun
      currentRun = {
        status,
        start: timestamp,
        end: timestamp,
        count: 1,
      };
    }
  }

  // Push the final run if it exists
  if (currentRun !== undefined) {
    result.push(currentRun);
  }

  return result;
}
