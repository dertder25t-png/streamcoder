// Edge cases:
// - If size is less than 1, throw a RangeError.
// - If items is an empty array, return an empty array.
// - If size is 0, return an array with a single subarray containing all items.

// Boundary inputs:
// - size: 1
// - size: items.length
// - size: items.length + 1
// - items: []

// Cleanup requirements:
// - No need for cleanup after function execution.

export function chunkArray<T>(items: readonly T[], size: number): T[][] {
  if (size < 1) {
    throw new RangeError("Size must be at least 1");
  }

  const result: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    result.push(items.slice(i, i + size));
  }
  return result;
}
