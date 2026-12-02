export type StatusLogEntry<T extends string> = {
  timestamp: number;
  status: T;
};

export type CollapsedRun<T extends string> = {
  status: T;
  start: number;
  end: number;
  count: number;
};

export function collapseStatusLog<T extends string>(
  entries: readonly StatusLogEntry<T>[]
): readonly CollapsedRun<T>[] {
  if (entries.length === 0) {
    return [];
  }

  const result: CollapsedRun<T>[] = [];

  let currentRun: CollapsedRun<T> | undefined = undefined;

  for (const entry of entries) {
    const { timestamp, status } = entry;

    // Validate input shape (strictness)
    if (typeof timestamp !== 'number' || typeof status !== 'string') {
      // In a production context you might throw, but per spec we assume valid input.
      continue;
    }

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
      // Finalize current run and start a new one
      result.push(currentRun!);
      currentRun = {
        status,
        start: timestamp,
        end: timestamp,
        count: 1,
      };
    }
  }

  if (currentRun !== undefined) {
    result.push(currentRun);
  }

  return result;
}
