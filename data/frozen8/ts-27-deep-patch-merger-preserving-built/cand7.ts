type DeepPatch<T> = {
  [K in keyof T]?: T[K] extends object ? (T[K] extends Date | RegExp | Function | Array<unknown> ? T[K] : DeepPatch<T[K]>) : T[K];
};

function applyDeepPatch<T extends object>(base: T, patch: DeepPatch<T>): T {
  const result = { ...base };
  for (const key in patch) {
    if (patch.hasOwnProperty(key)) {
      const baseValue = base[key];
      const patchValue = patch[key];
      if (baseValue instanceof Date || baseValue instanceof RegExp || typeof baseValue === 'function') {
        result[key] = patchValue;
      } else if (Array.isArray(baseValue) && Array.isArray(patchValue)) {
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
