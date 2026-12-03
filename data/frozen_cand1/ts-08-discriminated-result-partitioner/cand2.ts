// Tricky edge cases:
// 1. Empty array input should return { values: [], errors: [] }
// 2. Mixed array with both ok and not-ok results should correctly partition them
// 3. Falsy values in ok payloads should be preserved
// 4. Falsy values in not-ok errors should be preserved

// Boundary inputs:
// - Empty array: []
// - Array with only ok results: [{ ok: true, value: T }]
// - Array with only not-ok results: [{ ok: false, error: E }]
// - Array with a mix of ok and not-ok results
// - Array with falsy values in both ok and not-ok positions

// Cleanup requirements:
// - No need for any cleanup as the function is pure and does not modify any external state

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
