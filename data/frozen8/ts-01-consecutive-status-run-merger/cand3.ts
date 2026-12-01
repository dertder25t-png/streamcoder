type StatusRun<T extends string> = { status: T; start: number; end: number; count: number };

export function collapseStatusLog<T extends string>(entries: { timestamp: number; status: T }[]): StatusRun<T>[] {
    if (entries.length === 0) return [];

    const runs: StatusRun<T>[] = [];
    let currentRun: { status: T; start: number } | null = null;

    for (const entry of entries) {
        if (currentRun === null || currentRun.status !== entry.status) {
            if (currentRun !== null) {
                runs.push({ ...currentRun, end: entry.timestamp - 1, count: entry.timestamp - currentRun.start });
            }
            currentRun = { status: entry.status, start: entry.timestamp };
        }
    }

    if (currentRun !== null) {
        runs.push({ ...currentRun, end: entries[entries.length - 1].timestamp, count: entries[entries.length - 1].timestamp - currentRun.start + 1 });
    }

    return runs;
}
