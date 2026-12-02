export function fillMissingHours(
  points: readonly { hourMs: number; value: number }[],
  fillValue: number = 0
): { hourMs: number; value: number }[] {
  if (points.length <= 1) {
    return [...points];
  }

  const result: { hourMs: number; value: number }[] = [];
  let currentPointIndex = 0;

  const start = points[0].hourMs;
  const end = points[points.length - 1].hourMs;

  for (let time = start; time <= end; time += 3600000) {
    if (time === points[currentPointIndex].hourMs) {
      result.push(points[currentPointIndex]);
      currentPointIndex++;
    } else {
      result.push({ hourMs: time, value: fillValue });
    }
  }

  return result;
}
