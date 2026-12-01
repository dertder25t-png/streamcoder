type CollapseStatusLogRun<T extends string> = {
  status: T;
  start: number;
  end: number;
  count: number;
};

export function collapseStatusLog<T extends string>(
  entries: Array<{ timestamp: number; status: T }>
): CollapseStatusLogRun<T>[] {
  if (entries.length === 0) {
    return [];
  }

  const runs: CollapseStatusLogRun<T>[] = [];
  let currentRun: { status: T; start: number; end: number; count: number } | null = null;

  for (const entry of entries) {
    if (currentRun === null || currentRun.status !== entry.status) {
      if (currentRun !== null) {
        runs.push(currentRun);
      }
      currentRun = {
        status: entry.status,
        start: entry.timestamp,
        end: entry.timestamp,
        count: 1,
      };
    } else {
      currentRun.count++;
      currentRun.end = entry.timestamp;
    }
  }

  if (currentRun !== null) {
    runs.push(currentRun);
  }

  return runs;
}
