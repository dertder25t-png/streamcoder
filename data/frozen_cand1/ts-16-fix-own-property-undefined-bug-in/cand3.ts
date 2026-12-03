// Tricky edge cases:
// - If keys array contains undefined, it should be ignored.
// - If keys array contains non-enumerable properties, they should be ignored.
// - If source object has properties with value 0, "", false, or null, they should be included.
// - If source object has inherited properties, they should be ignored.
// - If keys array is empty, the function should return an empty object.
// - If source object is null or undefined, the function should throw an error.

export function pickDefinedKeys<T extends object, K extends keyof T>(
  source: T,
  keys: readonly K[],
): Pick<T, K> {
  if (source === null || source === undefined) {
    throw new Error("Source cannot be null or undefined");
  }

  const result = {} as Pick<T, K>;
  for (const key of keys) {
    if (key in source && source[key] !== undefined) {
      result[key] = source[key];
    }
  }
  return result;
}
