function subtractIntervals(
  base: readonly [number, number][],
  cutouts: readonly [number, number][]
): [number, number][] {
  // Helper function to merge overlapping intervals
  const mergeIntervals = (intervals: [number, number][]) => {
    intervals.sort((a, b) => a[0] - b[0]);
    const result: [number, number][] = [];
    for (const interval of intervals) {
      if (result.length === 0 || result[result.length - 1][1] < interval[0]) {
        result.push(interval);
      } else {
        result[result.length - 1][1] = Math.max(result[result.length - 1][1], interval[1]);
      }
    }
    return result;
  };

  // Helper function to subtract intervals
  const subtract = (base: [number, number][], cutout: [number, number]) => {
    const result: [number, number][] = [];
    for (const interval of base) {
      if (cutout[0] >= interval[1] || cutout[1] <= interval[0]) {
        result.push(interval);
      } else {
        if (cutout[0] > interval[0]) {
          result.push([interval[0], cutout[0]]);
        }
        if (cutout[1] < interval[1]) {
          result.push([cutout[1], interval[1]]);
        }
      }
    }
    return mergeIntervals(result);
  };

  // Validate intervals
  for (const interval of [...base, ...cutouts]) {
    if (interval[0] > interval[1]) {
      throw new RangeError('Inverted interval found');
    }
    if (interval[0] === interval[1]) {
      continue;
    }
  }

  // Process cutouts
  let result: [number, number][] = [...base];
  for (const cutout of cutouts) {
    result = subtract(result, cutout);
  }

  return result;
}

export { subtractIntervals };
