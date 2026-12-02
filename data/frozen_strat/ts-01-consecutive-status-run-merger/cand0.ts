type StatusRun<T extends string> = { status: T; start: number; end: number; count: number };

export function collapseStatusLog<T extends string>(entries: { timestamp: number; status: T }[]): StatusRun<T>[] {
    if (entries.length === 0) return [];

    const runs: StatusRun<T>[] = [];
    let currentRun: StatusRun<T> | null = null;

    for (const entry of entries) {
        if (currentRun === null || currentRun.status !== entry.status) {
            if (currentRun !== null) {
                runs.push(currentRun);
            }
            currentRun = { status: entry.status, start: entry.timestamp, end: entry.timestamp, count: 1 };
        } else {
            currentRun.end = entry.timestamp;
            currentRun.count++;
        }
    }

    if (currentRun !== null) {
        runs.push(currentRun);
    }

    return runs;
}
