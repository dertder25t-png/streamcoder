function isValidInterval(interval: [number, number]): boolean {
    if (interval[0] > interval[1]) {
        throw new RangeError('Invalid interval: start must be less than or equal to end');
    }
    return true;
}

function coalesceIntervals(intervals: [number, number][]): [number, number][] {
    const sortedIntervals = intervals.sort((a, b) => a[0] - b[0]);
    const coalesced: [number, number][] = [];
    let currentInterval = sortedIntervals[0];

    for (const interval of sortedIntervals.slice(1)) {
        if (interval[0] < currentInterval[1]) {
            currentInterval[1] = Math.max(currentInterval[1], interval[1]);
        } else {
            coalesced.push(currentInterval);
            currentInterval = interval;
        }
    }

    coalesced.push(currentInterval);
    return coalesced;
}

export function subtractIntervals(base: readonly [number, number][], cutouts: readonly [number, number][]): [number, number][] {
    if (base.some(interval => !isValidInterval(interval))) {
        throw new RangeError('One or more base intervals are invalid');
    }
    if (cutouts.some(interval => !isValidInterval(interval))) {
        throw new RangeError('One or more cutout intervals are invalid');
    }

    let result: [number, number][] = coalesceIntervals([...base]);

    for (const cutout of cutouts) {
        const newResult: [number, number][] = [];
        for (const interval of result) {
            if (cutout[0] >= interval[1] || cutout[1] <= interval[0]) {
                newResult.push(interval);
            } else {
                if (cutout[0] > interval[0]) {
                    newResult.push([interval[0], cutout[0]]);
                }
                if (cutout[1] < interval[1]) {
                    newResult.push([cutout[1], interval[1]]);
                }
            }
        }
        result = newResult;
    }

    return result.filter(interval => interval[0] !== interval[1]);
}
