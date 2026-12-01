/**
 * Collapses consecutive identical statuses into runs.
 * @param log - An array of { timestamp: number; status: T } entries.
 * @returns An array of runs shaped { status: T; start: number; end: number; count: number }.
 */
export function collapseStatusLog<T extends string>(log: { timestamp: number; status: T }[]): { status: T; start: number; end: number; count: number }[] {
    if (log.length === 0) {
        return [];
    }

    const runs: { status: T; start: number; end: number; count: number }[] = [];
    let currentRun: { status: T; start: number; count: number } = { status: log[0].status, start: log[0].timestamp, count: 1 };

    for (let i = 1; i < log.length; i++) {
        if (log[i].status === currentRun.status) {
            currentRun.count++;
        } else {
            runs.push({ ...currentRun, end: log[i - 1].timestamp });
            currentRun = { status: log[i].status, start: log[i].timestamp, count: 1 };
        }
    }

    runs.push({ ...currentRun, end: log[log.length - 1].timestamp });

    return runs;
}
