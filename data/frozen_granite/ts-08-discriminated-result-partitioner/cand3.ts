export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

export function partitionResults<T, E>(results: readonly Result<T, E>[]): { values: T[]; errors: E[] } {
  const values: T[] = [];
  const errors: E[] = [];

  for (const result of results) {
    if (result.ok === true) {
      // Narrow to { ok: true; value: T }
      values.push(result.value);
    } else {
      // Narrow to { ok: false; error: E }
      errors.push(result.error);
    }
  }

  return { values, errors };
}
