export function fillMissingHours(
  points: readonly { hourMs: number; value: number }[],
  fillValue: number = 0
): { hourMs: number; value: number }[] {
  if (points.length <= 1) {
    return [...points];
  }

  const filledPoints: { hourMs: number; value: number }[] = [];
  let currentPointIndex = 0;

  for (let i = points[0].hourMs; i <= points[points.length - 1].hourMs; i += 3600000) {
    if (points[currentPointIndex]?.hourMs === i) {
      filledPoints.push(points[currentPointIndex]);
      currentPointIndex++;
    } else {
      filledPoints.push({ hourMs: i, value: fillValue });
    }
  }

  return filledPoints;
}
