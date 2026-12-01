function normalizeScores(
  values: readonly number[],
  targetMin: number = 0,
  targetMax: number = 1
): number[] {
  if (values.length === 0) return [];

  const finiteValues = values.filter((v) => !isNaN(v) && isFinite(v));
  if (finiteValues.length === 0) return values.map(() => targetMin);

  const [min, max] = [Math.min(...finiteValues), Math.max(...finiteValues)];
  if (min === max) return values.map(() => targetMin);

  if (targetMin > targetMax) throw new RangeError('targetMin must be less than targetMax');

  return values.map((v) => {
    if (isNaN(v) || !isFinite(v)) return v;
    return ((v - min) / (max - min)) * (targetMax - targetMin) + targetMin;
  });
}

export { normalizeScores };
