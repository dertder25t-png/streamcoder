export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

export function partitionResults<T, E>(results: readonly Result<T, E>[]): { values: T[]; errors: E[] } {
  const values: T[] = [];
  const errors: E[] = [];

  for (const result of results) {
    // Exact literal narrowing ensures correct branches without any assertions.
    if (result.ok === true) {
      // The member `value` exists and is of type T.
      values.push(result.value);
    } else if (result.ok === false) {
      // The member `error` exists and is of type E.
      errors.push(result.error);
    }
    // The type system guarantees only `ok` true or false exist, so no else needed.
  }

  return { values, errors };
}
