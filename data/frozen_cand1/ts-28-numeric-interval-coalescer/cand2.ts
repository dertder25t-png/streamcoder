// Tricky edge cases:
// - Overlapping intervals in the base array
// - Cutouts that are exactly at the boundaries of base intervals
// - Cutouts that cover the entire base interval
// - Empty intervals in the base or cutout arrays
// - Inverted intervals in the base or cutout arrays

import { isNumber } from 'util';

export function subtractIntervals(base: readonly [number, number][], cutouts: readonly [number, number][]): [number, number][] {
  if (!base || !cutouts) throw new Error('Input arrays must not be null or undefined');

  const result: [number, number][] = [];
  let currentBaseIndex = 0;

  base.forEach(([baseStart, baseEnd]) => {
    if (!isNumber(baseStart) || !isNumber(baseEnd) || baseStart >= baseEnd) throw new RangeError('Base intervals must be valid half-open intervals');

    for (const [cutoutStart, cutoutEnd] of cutouts) {
      if (!isNumber(cutoutStart) || !isNumber(cutoutEnd) || cutoutStart >= cutoutEnd) throw new RangeError('Cutout intervals must be valid half-open intervals');

      if (cutoutStart >= baseEnd || cutoutEnd <= baseStart) continue; // No overlap

      if (cutoutStart > baseStart) result.push([baseStart, cutoutStart]); // Add left part

      if (cutoutEnd < baseEnd) result.push([cutoutEnd, baseEnd]); // Add right part
    }

    if (currentBaseIndex === 0 || baseStart > base[baseIndex - 1][1]) {
      result.push([baseStart, baseEnd]); // Add non-overlapping part
    }
    currentBaseIndex++;
  });

  return result;
}
