// Tricky edge cases:
// - Empty input array should return an empty array.
// - Consecutive identical statuses should merge into one run.
// - Non-consecutive repeats should remain separate runs.
// - Input array is never mutated.
// - Return type should preserve a narrow string literal union.

type Run<T extends string> = { status: T; start: number; end: number; count: number };

export function collapseStatusLog<T extends string>(logs: { timestamp: number; status: T }[]): Run<T>[] {
    if (logs.length === 0) return [];

    const result: Run<T>[] = [];
    let currentRun: Run<T> | undefined = { status: logs[0].status, start: logs[0].timestamp, end: logs[0].timestamp, count: 1 };

    for (const log of logs.slice(1)) {
        if (log.status === currentRun?.status) {
            currentRun.count++;
            currentRun.end = log.timestamp;
        } else {
            if (currentRun) result.push(currentRun);
            currentRun = { status: log.status, start: log.timestamp, end: log.timestamp, count: 1 };
        }
    }

    if (currentRun) result.push(currentRun);

    return result;
}
