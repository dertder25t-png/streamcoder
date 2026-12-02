import { cloneDeep } from 'lodash';

export function fillMissingHours(
  points: readonly { hourMs: number; value: number }[],
  fillValue: number = 0
): { hourMs: number; value: number }[] {
  if (points.length <= 1) {
    return cloneDeep(points);
  }

  const filledPoints: { hourMs: number; value: number }[] = [];
  const start = points[0].hourMs;
  const end = points[points.length - 1].hourMs;

  for (let current = start; current <= end; current += 3600000) {
    const existingPoint = points.find(point => point.hourMs === current);
    if (existingPoint) {
      filledPoints.push({ ...existingPoint });
    } else {
      filledPoints.push({ hourMs: current, value: fillValue });
    }
  }

  return filledPoints;
}
