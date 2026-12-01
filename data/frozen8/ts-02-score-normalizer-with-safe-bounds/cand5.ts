import { isFinite, Number } from 'node:util';

function normalizeScores(
  values: readonly number[],
  targetMin: number = 0,
  targetMax: number = 1
): number[] {
  if (targetMin > targetMax) {
    throw new RangeError('targetMin must be less than or equal to targetMax');
  }

  if (values.length === 0) {
    return [];
  }

  const filteredValues = values.filter(isFinite);
  if (filteredValues.length === 0) {
    return values.map(() => targetMin);
  }

  const min = Math.min(...filteredValues);
  const max = Math.max(...filteredValues);
  const range = max - min;
  if (range === 0) {
    return values.map(() => targetMin);
  }

  return values.map(value => {
    if (!isFinite(value)) {
      return targetMin;
    }
    return ((value - min) / range) * (targetMax - targetMin) + targetMin;
  });
}

export { normalizeScores };
