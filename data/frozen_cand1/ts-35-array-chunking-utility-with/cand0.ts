// Edge cases to consider:
// - If size is less than 1, throw a RangeError.
// - If items is an empty array, return an empty array.
// - If size is 1, each chunk should contain a single item.
// - The last chunk may contain fewer than size items if the array length is not a multiple of size.

export function chunkArray<T>(items: readonly T[], size: number): T[][] {
    if (size < 1) {
        throw new RangeError('Size must be at least 1');
    }

    const result: T[][] = [];
    for (let i = 0; i < items.length; i += size) {
        result.push(items.slice(i, i + size));
    }
    return result;
}
