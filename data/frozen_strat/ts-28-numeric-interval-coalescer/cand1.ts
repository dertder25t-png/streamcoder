export function subtractIntervals(base: readonly [number, number][], cutouts: readonly [number, number][]): [number, number][] {
    // Normalize intervals: remove empty and inverted intervals
    const normalizedBase = base.filter(([start, end]) => start < end);
    const normalizedCutouts = cutouts.filter(([start, end]) => start < end);

    // Coalesce overlapping or touching intervals in the base
    const coalescedBase = normalizedBase.reduce<[number, number][]>((acc, interval) => {
        if (acc.length === 0) {
            acc.push(interval);
        } else {
            const last = acc[acc.length - 1];
            if (interval[0] <= last[1]) {
                acc[acc.length - 1] = [last[0], Math.max(last[1], interval[1])];
            } else {
                acc.push(interval);
            }
        }
        return acc;
    }, []);

    // Subtract cutouts from the coalesced base intervals
    const result: [number, number][] = [];
    coalescedBase.forEach((baseInterval) => {
        normalizedCutouts.forEach((cutout) => {
            if (cutout[0] >= baseInterval[0] && cutout[1] <= baseInterval[1]) {
                // Cutout completely covers the base interval
                return;
            }
            if (cutout[0] <= baseInterval[0] && cutout[1] >= baseInterval[1]) {
                // Cutout is completely outside the base interval
                result.push(baseInterval);
                return;
            }
            if (cutout[0] <= baseInterval[0] && cutout[1] > baseInterval[0]) {
                // Cutout starts before the base interval
                result.push([cutout[1], baseInterval[1]]);
                return;
            }
            if (cutout[0] < baseInterval[1] && cutout[1] >= baseInterval[1]) {
                // Cutout ends after the base interval
                result.push([baseInterval[0], cutout[0]]);
                return;
            }
        });
    });

    return result;
}
