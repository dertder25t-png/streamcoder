// Tricky edge cases:
// - Keys that are not in the source object should be ignored.
// - Inherited properties should be ignored.
// - Falsy values (0, "", false, null) should be included.
// - The keys array can contain duplicates, but each key should only be used once.

export function pickDefinedKeys<T extends object, K extends keyof T>(
  source: T,
  keys: readonly K[],
): Pick<T, K> {
  const result = {} as Pick<T, K>;
  for (const key of keys) {
    if (key in source) {
      result[key] = source[key];
    }
  }
  return result;
}
