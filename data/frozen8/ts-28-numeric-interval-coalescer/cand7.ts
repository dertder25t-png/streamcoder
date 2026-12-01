function coalesceIntervals(intervals: [number, number][]): [number, number][] {
    const sortedIntervals = intervals.sort((a, b) => a[0] - b[0]);
    const coalesced: [number, number][] = [];

    for (const [start, end] of sortedIntervals) {
        if (coalesced.length === 0 || coalesced[coalesced.length - 1][1] < start) {
            coalesced.push([start, end]);
        } else {
            coalesced[coalesced.length - 1][1] = Math.max(coalesced[coalesced.length - 1][1], end);
        }
    }

    return coalesced;
}

function subtractIntervals(base: readonly [number, number][], cutouts: readonly [number, number][]): [number, number][] {
    let result: [number, number][] = [...base];

    for (const [cutoutStart, cutoutEnd] of cutouts) {
        if (cutoutStart > cutoutEnd) {
            throw new RangeError("Cutout interval is inverted");
        }

        result = coalesceIntervals(result.filter(([baseStart, baseEnd]) => {
            if (baseStart >= cutoutEnd || baseEnd <= cutoutStart) {
                return true;
            } else if (baseStart < cutoutStart && baseEnd > cutoutEnd) {
                return true;
            } else if (baseStart < cutoutStart) {
                return [baseStart, cutoutStart];
            } else {
                return [cutoutEnd, baseEnd];
            }
        }));
    }

    return result.filter(([start, end]) => start !== end);
}

export { subtractIntervals };
