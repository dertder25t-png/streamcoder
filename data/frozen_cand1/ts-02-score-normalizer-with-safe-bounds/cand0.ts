// Tricky edge cases:
// - Empty array should return an empty array.
// - Array with all equal values should map every entry to targetMin.
// - Passing NaN, Infinity, or targetMin > targetMax should throw a RangeError.

export function normalizeScores(
  values: readonly number[],
  targetMin: number = 0,
  targetMax: number = 1
): number[] {
  if (values.length === 0) return [];

  const finiteValues = values.filter(value => !isNaN(value) && isFinite(value));
  if (finiteValues.length === 0) throw new RangeError('Array contains non-finite values.');

  const minValue = Math.min(...finiteValues);
  const maxValue = Math.max(...finiteValues);

  if (minValue === maxValue) return finiteValues.map(() => targetMin);

  if (targetMin > targetMax) throw new RangeError('targetMin must be less than or equal to targetMax.');

  return finiteValues.map(value => 
    ((value - minValue) / (maxValue - minValue)) * (targetMax - targetMin) + targetMin
  );
}
