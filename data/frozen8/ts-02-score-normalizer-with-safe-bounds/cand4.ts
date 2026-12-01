function normalizeScores(
  values: readonly number[],
  targetMin: number = 0,
  targetMax: number = 1
): number[] {
  if (values.length === 0) return [];

  const finiteValues = values.filter(value => Number.isFinite(value));
  if (finiteValues.length === 0) return Array(values.length).fill(targetMin);

  const minValue = Math.min(...finiteValues);
  const maxValue = Math.max(...finiteValues);

  if (minValue === maxValue || targetMin > targetMax) {
    throw new RangeError('Invalid range or equal min and max values');
  }

  return values.map(value => {
    if (!Number.isFinite(value)) return targetMin;
    return ((value - minValue) / (maxValue - minValue)) * (targetMax - targetMin) + targetMin;
  });
}

export { normalizeScores };
