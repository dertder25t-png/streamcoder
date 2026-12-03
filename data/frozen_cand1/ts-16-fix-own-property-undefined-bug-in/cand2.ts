// Tricky edge cases:
// 1. Inherited properties should be omitted even if listed in keys.
// 2. Falsy values (0, "", false, null) should be included.
// 3. Keys that do not exist in the source should be omitted.
// 4. The source object itself should not be modified.

export function pickDefinedKeys<T extends object, K extends keyof T>(
  source: T,
  keys: readonly K[],
): Pick<T, K> {
  const result = {} as Pick<T, K>;
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(source, key) && source[key] !== undefined) {
      result[key] = source[key];
    }
  }
  return result;
}
