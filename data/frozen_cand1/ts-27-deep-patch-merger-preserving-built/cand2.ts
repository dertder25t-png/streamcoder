// Tricky edge cases:
// - Merging Date and RegExp values should replace instead of merging.
// - Arrays in patch should replace arrays in base, not merge them.
// - Functions in base and patch should replace each other, not merge.
// - Handling of null or undefined in patch should behave as expected.
// - Ensure no mutation of base or patch objects.

type DeepPatch<T> = {
  [K in keyof T]?: T[K] extends object
    ? T[K] extends Date | RegExp | Function | Map<unknown, unknown> | Set<unknown>
      ? T[K]
      : DeepPatch<T[K]>
    : T[K];
};

function applyDeepPatch<T extends object>(base: T, patch: DeepPatch<T>): T {
  const result: Partial<T> = {};

  for (const key in base) {
    if (patch[key] !== undefined) {
      const baseValue = base[key];
      const patchValue = patch[key] as unknown;

      if (baseValue instanceof Date || baseValue instanceof RegExp || baseValue instanceof Function || baseValue instanceof Map || baseValue instanceof Set) {
        result[key] = patchValue;
      } else if (typeof baseValue === 'object' && baseValue !== null) {
        result[key] = applyDeepPatch(baseValue, patchValue as DeepPatch<unknown>);
      } else {
        result[key] = patchValue;
      }
    } else {
      result[key] = base[key];
    }
  }

  for (const key in patch) {
    if (!(key in base)) {
      result[key] = patch[key];
    }
  }

  return { ...base, ...result } as T;
}
