// Tricky edge cases:
// - Empty array or single point should return a shallow copy
// - Missing intervals should be filled with fillValue (default 0)
// - Original point values should not be overwritten
// - Input array should not be mutated

export function fillMissingHours(
  points: readonly { hourMs: number; value: number }[],
  fillValue: number = 0
): { hourMs: number; value: number }[] {
  if (points.length <= 1) {
    return [...points];
  }

  const result: { hourMs: number; value: number }[] = [];
  const start = points[0].hourMs;
  const end = points[points.length - 1].hourMs;
  const interval = 3_600_000; // 1 hour in milliseconds

  let current = start;
  while (current <= end) {
    const found = points.find(point => point.hourMs === current);
    if (found) {
      result.push(found);
    } else {
      result.push({ hourMs: current, value: fillValue });
    }
    current += interval;
  }

  return result;
}
