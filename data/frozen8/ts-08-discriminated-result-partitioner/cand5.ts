/**
 * Partitions an array of Result<T, E> into values and errors.
 * @param results - Array of Result<T, E> to partition.
 * @returns Object containing arrays of values and errors.
 */
export function partitionResults<T, E>(
  results: readonly Result<T, E>[]
): { values: T[]; errors: E[] } {
  const values: T[] = [];
  const errors: E[] = [];

  for (const result of results) {
    if (result.ok) {
      values.push(result.value);
    } else {
      errors.push(result.error);
    }
  }

  return { values, errors };
}
