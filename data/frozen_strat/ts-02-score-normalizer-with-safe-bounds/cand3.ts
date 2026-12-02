export function normalizeScores(
  values: readonly number[],
  targetMin: number = 0,
  targetMax: number = 1
): number[] {
  if (values.length === 0) return [];
  if (targetMin > targetMax) throw new RangeError("targetMin must be less than targetMax");

  const finiteValues = values.filter(value => Number.isFinite(value));
  if (finiteValues.length === 0) return Array(values.length).fill(targetMin);

  const minValue = Math.min(...finiteValues);
  const maxValue = Math.max(...finiteValues);
  const span = maxValue - minValue;
  const targetSpan = targetMax - targetMin;

  return values.map(value => {
    if (!Number.isFinite(value)) throw new RangeError("Array contains non-finite values");
    const normalized = ((value - minValue) / span) * targetSpan + targetMin;
    return Number.isNaN(normalized) ? targetMin : normalized;
  });
}
