// Tricky edge cases:
// - Empty input array should return { values: [], errors: [] }
// - Array with only { ok: true } should return { values: [value], errors: [] }
// - Array with only { ok: false } should return { values: [], errors: [error] }
// - Mixed array with both { ok: true } and { ok: false } should maintain original order
// - Falsy payloads (0, "", false, null) should be preserved in both arrays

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
