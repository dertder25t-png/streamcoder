type Interval = readonly [number, number];

function subtractIntervals(base: Interval[], cutouts: Interval[]): Interval[] {
    const result: Interval[] = [];
    const mergedBase: Interval[] = mergeIntervals(base);

    for (const baseInterval of mergedBase) {
        let start = baseInterval[0];
        let end = baseInterval[1];

        for (const cutout of cutouts) {
            if (cutout[1] <= start || cutout[0] >= end) {
                continue; // Cutout is outside the current base interval
            }

            if (cutout[0] > start) {
                result.push([start, cutout[0]]); // Add the left part of the base interval
            }

            if (cutout[1] < end) {
                start = cutout[1]; // Move the start to the right part of the base interval
            } else {
                start = end; // The entire base interval is cut out
                break;
            }
        }

        if (start < end) {
            result.push([start, end]); // Add the remaining part of the base interval
        }
    }

    return result;
}

function mergeIntervals(intervals: Interval[]): Interval[] {
    const sortedIntervals = intervals.slice().sort((a, b) => a[0] - b[0]);
    const merged: Interval[] = [];

    for (const interval of sortedIntervals) {
        if (merged.length === 0 || merged[merged.length - 1][1] < interval[0]) {
            merged.push(interval); // No overlap, add the new interval
        } else {
            merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], interval[1]); // Overlap, merge with the last interval
        }
    }

    return merged;
}

export { subtractIntervals };
