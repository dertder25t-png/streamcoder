function normalizeScores(
  values: readonly number[],
  targetMin: number = 0,
  targetMax: number = 1
): number[] {
  if (values.length === 0) {
    return [];
  }

  const finiteValues = values.filter(value => isFinite(value));
  if (finiteValues.length === 0) {
    throw new RangeError('Array must contain at least one finite number');
  }

  const minValue = Math.min(...finiteValues);
  const maxValue = Math.max(...finiteValues);

  if (minValue === maxValue) {
    return values.map(() => targetMin);
  }

  if (targetMin > targetMax) {
    throw new RangeError('targetMin must be less than or equal to targetMax');
  }

  return values.map(value => {
    if (!isFinite(value)) {
      throw new RangeError('Array must not contain NaN or Infinity');
    }
    return ((value - minValue) / (maxValue - minValue)) * (targetMax - targetMin) + targetMin;
  });
}

export { normalizeScores };
