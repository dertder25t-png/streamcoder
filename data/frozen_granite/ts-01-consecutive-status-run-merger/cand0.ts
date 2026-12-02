type Run<T extends string> = {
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
  let currentRun: Run<T> | undefined;

  for (const entry of entries) {
    const { timestamp, status } = entry;

    if (currentRun === undefined) {
      currentRun = {
        status,
        start: timestamp,
        end: timestamp,
        count: 1,
      };
    } else if (currentRun.status === status) {
      // Extend the current run
      currentRun.end = timestamp;
      currentRun.count += 1;
    } else {
      // End the current run and start a new one
      result.push(currentRun!);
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
