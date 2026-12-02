export function subtractIntervals(
  base: readonly [number, number][],
  cutouts: readonly [number, number][]
): [number, number][] {
  // Validate inputs
  if (base.some(([start, end]) => start >= end)) {
    throw new RangeError("Base intervals must have start < end");
  }
  if (cutouts.some(([start, end]) => start >= end)) {
    throw new RangeError("Cutout intervals must have start < end");
  }

  // Normalize intervals to be disjoint and sorted by start
  const normalizedBase = mergeIntervals(base);
  const normalizedCutouts = mergeIntervals(cutouts);

  // Subtract cutouts from base intervals
  const result: [number, number][] = [];
  let i = 0;
  let j = 0;

  while (i < normalizedBase.length && j < normalizedCutouts.length) {
    const [baseStart, baseEnd] = normalizedBase[i];
    const [cutoutStart, cutoutEnd] = normalizedCutouts[j];

    if (cutoutEnd <= baseStart) {
      // Cutout is before base interval, move to next cutout
      j++;
      continue;
    }

    if (baseEnd <= cutoutStart) {
      // Base interval is before cutout, add it to result
      result.push([baseStart, baseEnd]);
      i++;
      continue;
    }

    // Overlapping intervals
    if (baseStart < cutoutStart) {
      result.push([baseStart, cutoutStart]);
    }
    if (baseEnd > cutoutEnd) {
      normalizedBase[i] = [cutoutEnd, baseEnd]; // Update current base interval
      i++;
    } else {
      i++; // Move to next base interval
    }
  }

  // Add remaining base intervals
  while (i < normalizedBase.length) {
    result.push(normalizedBase[i]);
    i++;
  }

  return result;
}

// Helper function to merge overlapping or touching intervals into disjoint intervals
function mergeIntervals(intervals: readonly [number, number][]): [number, number][] {
  const sortedIntervals = intervals.sort((a, b) => a[0] - b[0]);
  const result: [number, number][] = [];

  for (const interval of sortedIntervals) {
    if (result.length === 0 || result[result.length - 1][1] < interval[0]) {
      result.push(interval);
    } else {
      // Merge overlapping intervals
      result[result.length - 1][1] = Math.max(result[result.length - 1][1], interval[1]);
    }
  }

  return result;
}
