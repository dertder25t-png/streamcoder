export function fillMissingHours(
  points: readonly { hourMs: number; value: number }[],
  fillValue: number = 0
): { hourMs: number; value: number }[] {
  if (points.length <= 1) {
    return [...points];
  }

  const result: { hourMs: number; value: number }[] = [];
  let currentPointIndex = 0;

  for (let i = points[0].hourMs; i <= points[points.length - 1].hourMs; i += 3600000) {
    if (points[currentPointIndex].hourMs === i) {
      result.push(points[currentPointIndex]);
      currentPointIndex++;
    } else {
      result.push({ hourMs: i, value: fillValue });
    }
  }

  return result;
}
