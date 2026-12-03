// Tricky edge cases:
// - Empty input array should return an empty array.
// - Consecutive identical statuses should be merged into a single run.
// - Non-consecutive repeats should remain separate runs in order.
// - The input array should not be mutated.
// - The return type should preserve a narrow string literal union.

export function collapseStatusLog<T extends string>(entries: { timestamp: number; status: T }[]): { status: T; start: number; end: number; count: number }[] {
    if (entries.length === 0) {
        return [];
    }

    const result: { status: T; start: number; end: number; count: number }[] = [];
    let currentRun: { status: T; start: number; end: number; count: number } | null = null;

    for (const entry of entries) {
        if (currentRun === null || currentRun.status !== entry.status) {
            if (currentRun !== null) {
                result.push(currentRun);
            }
            currentRun = { status: entry.status, start: entry.timestamp, end: entry.timestamp, count: 1 };
        } else {
            currentRun.end = entry.timestamp;
            currentRun.count++;
        }
    }

    if (currentRun !== null) {
        result.push(currentRun);
    }

    return result;
}
