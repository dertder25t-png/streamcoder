// Tricky edge cases:
// - Merging arrays: should replace the entire array, not merge elements.
// - Merging Date and RegExp: should replace the entire value, not merge properties.
// - Merging functions: should replace the entire function, not merge properties.
// - Merging nested plain objects: should merge deeply without mutating base or patch.
// - Handling null and undefined values in patch: should treat them as no-op.

type DeepPatch<T> = {
  [K in keyof T]?: T[K] extends object
    ? T[K] extends Date | RegExp | Function | Array<any> | Map<any, any> | Set<any>
      ? T[K]
      : DeepPatch<T[K]>
    : T[K];
};

export function applyDeepPatch<T extends object>(base: T, patch: DeepPatch<T>): T {
  const result = { ...base } as T;

  for (const key in patch) {
    if (patch.hasOwnProperty(key)) {
      const baseValue = base[key];
      const patchValue = patch[key];

      if (baseValue instanceof Date || baseValue instanceof RegExp || baseValue instanceof Function || Array.isArray(baseValue) || baseValue instanceof Map || baseValue instanceof Set) {
        result[key] = patchValue;
      } else if (typeof baseValue === 'object' && baseValue !== null) {
        result[key] = applyDeepPatch(baseValue, patchValue as DeepPatch<T[K]>);
      } else {
        result[key] = patchValue;
      }
    }
  }

  return result;
}
