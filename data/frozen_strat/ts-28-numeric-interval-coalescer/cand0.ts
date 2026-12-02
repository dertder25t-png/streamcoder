function coalesceIntervals(intervals: [number, number][]): [number, number][] {
    if (intervals.length === 0) return [];

    intervals.sort((a, b) => a[0] - b[0] || a[1] - b[1]);

    const coalesced: [number, number][] = [intervals[0]];
    for (let i = 1; i < intervals.length; i++) {
        const last = coalesced[coalesced.length - 1];
        const current = intervals[i];
        if (last[1] >= current[0]) {
            last[1] = Math.max(last[1], current[1]);
        } else {
            coalesced.push(current);
        }
    }
    return coalesced;
}

export function subtractIntervals(base: readonly [number, number][], cutouts: readonly [number, number][]): [number, number][] {
    if (base.some(([start, end]) => start === end || start > end)) {
        throw new RangeError('Invalid interval');
    }
    if (cutouts.some(([start, end]) => start === end || start > end)) {
        throw new RangeError('Invalid interval');
    }

    let result: [number, number][] = [...base];
    for (const cutout of cutouts) {
        result = coalesceIntervals(result.filter(([start, end]) => {
            if (cutout[0] >= end || cutout[1] <= start) {
                return true;
            } else if (cutout[0] > start && cutout[1] < end) {
                return false;
            } else {
                return true;
            }
        }));
    }
    return result;
}
