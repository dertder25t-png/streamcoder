type StatusRun<T extends string> = { status: T; start: number; end: number; count: number };

export function collapseStatusLog<T extends string>(logs: { timestamp: number; status: T }[]): StatusRun<T>[] {
  if (logs.length === 0) return [];

  const runs: StatusRun<T>[] = [];
  let currentRun: { status: T; start: number } | null = null;

  for (const log of logs) {
    if (currentRun === null || currentRun.status !== log.status) {
      if (currentRun !== null) {
        runs.push({ ...currentRun, end: log.timestamp - 1, count: log.timestamp - currentRun.start });
      }
      currentRun = { status: log.status, start: log.timestamp };
    }
  }

  if (currentRun !== null) {
    runs.push({ ...currentRun, end: logs[logs.length - 1].timestamp, count: logs[logs.length - 1].timestamp - currentRun.start + 1 });
  }

  return runs;
}
