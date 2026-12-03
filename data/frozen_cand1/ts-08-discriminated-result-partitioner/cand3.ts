// This function partitions an array of Result<T, E> objects into separate arrays of values and errors.
// It preserves falsy payloads (0, "", false, null) in both arrays.
// TypeScript narrows values to T[] and errors to E[] with zero type assertions at the call site.

export function partitionResults<T, E>(results: readonly Result<T, E>[]): { values: T[]; errors: E[] } {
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
