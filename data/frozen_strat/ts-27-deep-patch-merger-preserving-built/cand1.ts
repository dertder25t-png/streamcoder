type DeepPatch<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPatch<T[K]> | T[K] : T[K];
};

function applyDeepPatch<T extends object>(base: T, patch: DeepPatch<T>): T {
  const result = { ...base };

  for (const key in patch) {
    if (patch.hasOwnProperty(key)) {
      const baseValue = base[key];
      const patchValue = patch[key];

      if (baseValue instanceof Date && patchValue instanceof Date) {
        result[key] = patchValue;
      } else if (baseValue instanceof RegExp && patchValue instanceof RegExp) {
        result[key] = patchValue;
      } else if (baseValue instanceof Map && patchValue instanceof Map) {
        result[key] = new Map([...baseValue.entries(), ...patchValue.entries()]);
      } else if (baseValue instanceof Set && patchValue instanceof Set) {
        result[key] = new Set([...baseValue.values(), ...patchValue.values()]);
      } else if (typeof baseValue === 'function' && typeof patchValue === 'function') {
        result[key] = patchValue;
      } else if (baseValue !== null && patchValue !== null && typeof baseValue === 'object' && typeof patchValue === 'object') {
        result[key] = applyDeepPatch(baseValue, patchValue as DeepPatch<any>);
      } else {
        result[key] = patchValue;
      }
    }
  }

  return result;
}
