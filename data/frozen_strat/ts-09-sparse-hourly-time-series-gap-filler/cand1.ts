import { cloneDeep } from 'lodash';

export function fillMissingHours(
  points: readonly { hourMs: number; value: number }[],
  fillValue: number = 0
): { hourMs: number; value: number }[] {
  if (points.length <= 1) {
    return cloneDeep(points);
  }

  const filledPoints: { hourMs: number; value: number }[] = [];
  let currentPointIndex = 0;
  const totalDuration = points[points.length - 1].hourMs - points[0].hourMs;

  for (let time = points[0].hourMs; time <= points[points.length - 1].hourMs; time += 3600000) {
    if (time === points[currentPointIndex].hourMs) {
      filledPoints.push(points[currentPointIndex]);
      currentPointIndex++;
    } else {
      filledPoints.push({ hourMs: time, value: fillValue });
    }
  }

  return filledPoints;
}
