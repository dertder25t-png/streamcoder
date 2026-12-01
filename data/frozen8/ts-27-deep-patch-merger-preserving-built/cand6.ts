type DeepPatch<T> = {
  [K in keyof T]?: T[K] extends object
    ? T[K] extends Date | RegExp | Map<any, any> | Set<any> | Function | Array<any>
      ? T[K]
      : DeepPatch<T[K]>
    : T[K];
};

export function applyDeepPatch<T extends object>(base: T, patch: DeepPatch<T>): T {
  const result: Partial<T> = {};

  for (const key in base) {
    if (patch.hasOwnProperty(key)) {
      const baseValue = base[key];
      const patchValue = patch[key];

      if (baseValue instanceof Date || baseValue instanceof RegExp || baseValue instanceof Map || baseValue instanceof Set || typeof baseValue === 'function' || Array.isArray(baseValue)) {
        result[key] = patchValue;
      } else if (typeof baseValue === 'object' && baseValue !== null) {
        result[key] = applyDeepPatch(baseValue, patchValue as DeepPatch<T[K]>);
      } else {
        result[key] = baseValue;
      }
    } else {
      result[key] = base[key];
    }
  }

  return { ...base, ...result } as T;
}
