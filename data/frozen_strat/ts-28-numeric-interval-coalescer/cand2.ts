export function subtractIntervals(
  base: readonly [number, number][],
  cutouts: readonly [number, number][]
): [number, number][] {
  // Helper function to normalize intervals
  const normalizeInterval = (interval: [number, number]): [number, number] => {
    const [start, end] = interval;
    if (start > end) throw new RangeError('Invalid interval: start must not be greater than end');
    return [start, end];
  };

  // Normalize all intervals
  const normalizedBase = base.map(normalizeInterval);
  const normalizedCutouts = cutouts.map(normalizeInterval);

  // Helper function to coalesce overlapping intervals
  const coalesceIntervals = (intervals: [number, number][]): [number, number][] => {
    if (intervals.length === 0) return [];
    return intervals.sort((a, b) => a[0] - b[0]).reduce((acc, interval) => {
      const last = acc[acc.length - 1];
      if (last && interval[0] <= last[1]) {
        acc[acc.length - 1] = [last[0], Math.max(last[1], interval[1])];
      } else {
        acc.push(interval);
      }
      return acc;
    }, [] as [number, number][]);
  };

  // Coalesce base and cutout intervals
  const coalescedBase = coalesceIntervals(normalizedBase);
  const coalescedCutouts = coalesceIntervals(normalizedCutouts);

  // Helper function to subtract cutouts from base intervals
  const subtractCutouts = (base: [number, number][], cutouts: [number, number][]): [number, number][] => {
    return base.flatMap(([baseStart, baseEnd]) => {
      return cutouts.reduce<[number, number][]>(
        (acc, [cutoutStart, cutoutEnd]) => {
          if (cutoutEnd <= baseStart || cutoutStart >= baseEnd) {
            acc.push([baseStart, baseEnd]);
          } else if (cutoutStart > baseStart && cutoutEnd < baseEnd) {
            acc.push([baseStart, cutoutStart], [cutoutEnd, baseEnd]);
          } else if (cutoutStart === baseStart) {
            acc.push([cutoutEnd, baseEnd]);
          } else if (cutoutEnd === baseEnd) {
            acc.push([baseStart, cutoutStart]);
          }
          return acc;
        },
        []
      );
    });
  };

  // Subtract cutouts from coalesced base intervals
  const result = subtractCutouts(coalescedBase, coalescedCutouts);

  // Filter out empty intervals
  const filteredResult = result.filter(([start, end]) => start !== end);

  return filteredResult;
}
