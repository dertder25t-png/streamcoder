function coalesceIntervals(intervals: readonly [number, number][]): [number, number][] {
    if (intervals.length === 0) return [];

    const sortedIntervals = [...intervals].sort((a, b) => a[0] - b[0]);
    const coalesced: [number, number][] = [];
    let currentInterval = sortedIntervals[0];

    for (const nextInterval of sortedIntervals.slice(1)) {
        if (currentInterval[1] >= nextInterval[0]) {
            currentInterval[1] = Math.max(currentInterval[1], nextInterval[1]);
        } else {
            coalesced.push(currentInterval);
            currentInterval = nextInterval;
        }
    }

    coalesced.push(currentInterval);
    return coalesced;
}

export function subtractIntervals(base: readonly [number, number][], cutouts: readonly [number, number][]): [number, number][] {
    if (base.some(([start, end]) => start === end || start > end)) {
        throw new RangeError("Invalid intervals");
    }

    const coalescedBase = coalesceIntervals(base);
    const result: [number, number][] = [];

    for (const [start, end] of coalescedBase) {
        let currentStart = start;
        for (const [cutoutStart, cutoutEnd] of cutouts) {
            if (cutoutStart >= end || cutoutEnd <= start) continue;
            if (cutoutStart > currentStart) {
                result.push([currentStart, cutoutStart]);
            }
            currentStart = Math.max(currentStart, cutoutEnd);
        }
        if (currentStart < end) {
            result.push([currentStart, end]);
        }
    }

    return result;
}
