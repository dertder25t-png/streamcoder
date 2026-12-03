// Tricky edge cases:
// - Overlapping intervals should be coalesced before subtraction.
// - Cutouts inside base intervals should split them into two disjoint intervals.
// - Cutouts covering the entire base should result in an empty array.
// - Empty intervals (start === end) should be ignored.
// - Inverted intervals (start > end) should throw a RangeError.

export function subtractIntervals(
  base: readonly [number, number][],
  cutouts: readonly [number, number][]
): [number, number][] {
  // Flatten and sort intervals
  const sortedBase = base.filter(([start, end]) => start < end).sort((a, b) => a[0] - b[0]);
  const sortedCutouts = cutouts.filter(([start, end]) => start < end).sort((a, b) => a[0] - b[0]);

  // Helper function to merge overlapping intervals
  const mergeIntervals = (intervals: [number, number][]) => {
    const result: [number, number][] = [];
    for (const [start, end] of intervals) {
      if (result.length === 0 || result[result.length - 1][1] < start) {
        result.push([start, end]);
      } else {
        result[result.length - 1][1] = Math.max(result[result.length - 1][1], end);
      }
    }
    return result;
  };

  // Merge overlapping intervals in base and cutouts
  const mergedBase = mergeIntervals(sortedBase);
  const mergedCutouts = mergeIntervals(sortedCutouts);

  // Subtract cutouts from base intervals
  const result: [number, number][] = [];
  let baseIndex = 0;
  let cutoutIndex = 0;

  while (baseIndex < mergedBase.length && cutoutIndex < mergedCutouts.length) {
    const [baseStart, baseEnd] = mergedBase[baseIndex];
    const [cutoutStart, cutoutEnd] = mergedCutouts[cutoutIndex];

    if (cutoutEnd <= baseStart) {
      // Cutout is before the current base interval, move to the next cutout
      result.push([baseStart, baseEnd]);
      baseIndex++;
    } else if (cutoutStart >= baseEnd) {
      // Cutout is after the current base interval, move to the next base interval
      baseIndex++;
    } else {
      // Cutout overlaps with the current base interval
      if (cutoutStart > baseStart) {
        result.push([baseStart, cutoutStart]);
      }
      if (cutoutEnd < baseEnd) {
        mergedBase[baseIndex][0] = cutoutEnd;
        baseIndex++;
      } else {
        baseIndex++;
        cutoutIndex++;
      }
    }
  }

  // Add remaining base intervals
  while (baseIndex < mergedBase.length) {
    result.push(mergedBase[baseIndex]);
    baseIndex++;
  }

  return result;
}
