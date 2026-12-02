type Run<T extends string> = { status: T; start: number; end: number; count: number };

export function collapseStatusLog<T extends string>(
  logs: Array<{ timestamp: number; status: T }>
): Array<Run<T>> {
  if (logs.length === 0) return [];

  const runs: Array<Run<T>> = [];
  let currentRun: Run<T> | null = null;

  for (const log of logs) {
    if (currentRun === null || currentRun.status !== log.status) {
      if (currentRun !== null) {
        runs.push(currentRun);
      }
      currentRun = { status: log.status, start: log.timestamp, end: log.timestamp, count: 1 };
    } else {
      currentRun.end = log.timestamp;
      currentRun.count++;
    }
  }

  if (currentRun !== null) {
    runs.push(currentRun);
  }

  return runs;
}
