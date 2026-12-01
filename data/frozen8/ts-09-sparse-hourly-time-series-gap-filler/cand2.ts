import { cloneDeep } from 'lodash';

export function fillMissingHours(
  points: readonly { hourMs: number; value: number }[],
  fillValue: number = 0
): { hourMs: number; value: number }[] {
  if (points.length <= 1) {
    return cloneDeep(points);
  }

  const result: { hourMs: number; value: number }[] = [];
  let current = points[0];

  for (let i = 0; i < points.length; i++) {
    const next = points[i];
    const currentHour = current.hourMs;
    const nextHour = next.hourMs;

    if (currentHour !== nextHour) {
      result.push({ hourMs: currentHour, value: current.value });

      for (let j = currentHour + 3_600_000; j < nextHour; j += 3_600_000) {
        result.push({ hourMs: j, value: fillValue });
      }

      current = next;
    } else {
      result.push({ hourMs: currentHour, value: current.value });
      current = next;
    }
  }

  return result;
}
