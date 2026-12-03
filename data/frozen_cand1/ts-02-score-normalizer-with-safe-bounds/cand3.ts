// This function linearly maps finite numbers from their input min-max range
// into [targetMin, targetMax]. An empty array returns [], and an array where all
// values are equal maps every entry to targetMin instead of producing NaN.
// Passing NaN, Infinity, or targetMin > targetMax throws a RangeError.

export function normalizeScores(
  values: readonly number[],
  targetMin: number = 0,
  targetMax: number = 1
): number[] {
  if (values.length === 0) return [];

  let minValue = Number.MAX_VALUE;
  let maxValue = Number.MIN_VALUE;

  for (const value of values) {
    if (Number.isNaN(value) || value === Infinity || value === -Infinity) {
      throw new RangeError("Input array contains NaN, Infinity, or -Infinity");
    }
    if (value < minValue) minValue = value;
    if (value > maxValue) maxValue = value;
  }

  if (minValue === maxValue) return values.map(() => targetMin);

  if (targetMin > targetMax) {
    throw new RangeError("targetMin must be less than or equal to targetMax");
  }

  const range = maxValue - minValue;
  const targetRange = targetMax - targetMin;

  return values.map(value => ((value - minValue) / range) * targetRange + targetMin);
}
