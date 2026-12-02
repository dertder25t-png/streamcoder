export type StatusLogEntry<T extends string> = { timestamp: number; status: T };
export type CollapseRun<T extends string> = { status: T; start: number; end: number; count: number };

export function collapseStatusLog<T extends string>(logs: readonly StatusLogEntry<T>[]): readonly CollapseRun<T>[] {
  if (logs.length === 0) {
    return [];
  }

  const result: CollapseRun<T>[] = [];
  let currentRun: CollapseRun<T> | undefined;

  for (const entry of logs) {
    const { timestamp, status } = entry;

    if (currentRun === undefined) {
      currentRun = { status, start: timestamp, end: timestamp, count: 1 };
    } else if (currentRun.status === status) {
      // Extend the current run
      currentRun.end = timestamp;
      currentRun.count += 1;
    } else {
      // Finalize current run and start a new one
      if (currentRun !== undefined) {
        result.push(currentRun);
      }
      currentRun = { status, start: timestamp, end: timestamp, count: 1 };
    }
  }

  if (currentRun !== undefined) {
    result.push(currentRun);
  }

  return result;
}
