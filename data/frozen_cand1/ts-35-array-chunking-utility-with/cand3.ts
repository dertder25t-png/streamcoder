// This function splits an array into chunks of a specified size, preserving the item type T.
// It throws a RangeError if the size is less than 1.
// The return type is exactly T[][], without any widening to unknown[][].

export function chunkArray<T>(items: readonly T[], size: number): T[][] {
    if (size < 1) {
        throw new RangeError('Size must be at least 1');
    }

    const result: T[][] = [];
    for (let i = 0; i < items.length; i += size) {
        result.push(items.slice(i, i + size) as T[]);
    }
    return result;
}
