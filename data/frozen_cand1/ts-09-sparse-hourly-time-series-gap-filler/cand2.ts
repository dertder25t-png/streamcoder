// Tricky edge cases:
// - Empty array: return a shallow copy
// - Single-point array: return a shallow copy
// - No missing hours: return a shallow copy
// - fillValue should default to 0
// - Original points should not be overwritten
// - Input array should not be mutated

export function fillMissingHours(points: readonly { hourMs: number; value: number }[], fillValue: number = 0): { hourMs: number; value: number }[] {
  if (points.length <= 1) {
    return [...points]; // Shallow copy for empty or single-point arrays
  }

  const result: { hourMs: number; value: number }[] = [];
  const start = points[0].hourMs;
  const end = points[points.length - 1].hourMs;

  for (let current = start; current <= end; current += 3600000) {
    const point = points.find(p => p.hourMs === current);
    if (point) {
      result.push({ ...point }); // Shallow copy of existing point
    } else {
      result.push({ hourMs: current, value: fillValue });
    }
  }

  return result;
}
