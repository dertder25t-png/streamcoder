// Tricky edge cases:
// - Empty input array should return an empty array
// - Consecutive identical statuses should merge into one run
// - Non-consecutive repeats should remain separate runs in order
// - Input array should not be mutated
// - Return type should preserve a narrow string literal union

// Boundary inputs:
// - Input array with a single element
// - Input array with only identical statuses
// - Input array with alternating statuses
// - Input array with a mix of identical and alternating statuses

// Cleanup requirements:
// - No mutation of the input array
// - Preserving the narrow string literal union in the return type

export function collapseStatusLog<T extends string>(logs: { timestamp: number; status: T }[]): { status: T; start: number; end: number; count: number }[] {
    if (logs.length === 0) return [];

    const result: { status: T; start: number; end: number; count: number }[] = [];
    let currentRun: { status: T; start: number; count: number } | undefined = undefined;

    for (const log of logs) {
        if (currentRun === undefined || currentRun.status !== log.status) {
            if (currentRun !== undefined) {
                result.push({ ...currentRun, end: logs[result.length - 1].timestamp });
            }
            currentRun = { status: log.status, start: log.timestamp, count: 1 };
        } else {
            currentRun.count++;
        }
    }

    if (currentRun !== undefined) {
        result.push({ ...currentRun, end: logs[logs.length - 1].timestamp });
    }

    return result;
}
