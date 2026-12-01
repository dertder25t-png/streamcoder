/**
 * Collapses consecutive identical statuses into runs.
 * @param logs - Chronologically ordered array of { timestamp: number; status: T } entries.
 * @returns Array of runs with { status: T; start: number; end: number; count: number }.
 */
export function collapseStatusLog<T extends string>(logs: { timestamp: number; status: T }[]): { status: T; start: number; end: number; count: number }[] {
    if (logs.length === 0) return [];

    const runs: { status: T; start: number; end: number; count: number }[] = [];
    let currentRun: { status: T; start: number; end: number; count: number } | null = null;

    for (const log of logs) {
        if (currentRun === null || currentRun.status !== log.status) {
            currentRun = { status: log.status, start: log.timestamp, end: log.timestamp, count: 1 };
            runs.push(currentRun);
        } else {
            currentRun.end = log.timestamp;
            currentRun.count++;
        }
    }

    return runs;
}
