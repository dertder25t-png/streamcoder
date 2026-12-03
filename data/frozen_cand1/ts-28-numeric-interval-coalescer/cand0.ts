// Tricky edge cases:
// - Overlapping intervals should coalesce before subtraction.
// - Cutouts inside intervals should split them into two disjoint intervals.
// - Cutouts covering entire intervals should yield an empty array.
// - Empty intervals (start === end) should be ignored.
// - Inverted intervals (start > end) should throw a RangeError.

export function subtractIntervals(
  base: readonly [number, number][],
  cutouts: readonly [number, number][]
): [number, number][] {
  // Helper function to merge overlapping intervals
  const mergeIntervals = (intervals: [number, number][]) => {
    intervals.sort((a, b) => a[0] - b[0]);
    const merged: [number, number][] = [];
    for (const interval of intervals) {
      if (merged.length === 0 || merged[merged.length - 1][1] < interval[0]) {
        merged.push(interval);
      } else {
        merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], interval[1]);
      }
    }
    return merged;
  };

  // Helper function to subtract cutouts from intervals
  const subtractCutouts = (intervals: [number, number][], cutouts: [number, number][]) => {
    const result: [number, number][] = [];
    for (const interval of intervals) {
      for (const cutout of cutouts) {
        if (cutout[0] >= interval[1] || cutout[1] <= interval[0]) {
          // Cutout does not overlap with interval
          result.push(interval);
          break;
        } else {
          if (cutout[0] > interval[0]) {
            result.push([interval[0], cutout[0]]);
          }
          if (cutout[1] < interval[1]) {
            result.push([cutout[1], interval[1]]);
          }
        }
      }
    }
    return result;
  };

  // Validate input intervals
  for (const interval of [...base, ...cutouts]) {
    if (interval[0] > interval[1]) {
      throw new RangeError("Inverted interval found");
    }
  }

  // Merge base intervals
  const mergedBase = mergeIntervals([...base]);

  // Subtract cutouts from merged base intervals
  const result = subtractCutouts(mergedBase, cutouts);

  // Filter out empty intervals
  return result.filter(([start, end]) => start < end);
}
