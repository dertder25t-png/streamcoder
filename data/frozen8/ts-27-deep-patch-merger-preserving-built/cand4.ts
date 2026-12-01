type DeepPatch<T> = {
  [K in keyof T]?: T[K] extends object
    ? T[K] extends Date | RegExp | Function | Array<any> | Map<any, any> | Set<any>
      ? T[K]
      : DeepPatch<T[K]>
    : T[K];
};

function applyDeepPatch<T extends object>(base: T, patch: DeepPatch<T>): T {
  const result = { ...base } as T;

  for (const key in patch) {
    if (patch.hasOwnProperty(key)) {
      const baseValue = base[key];
      const patchValue = patch[key];

      if (baseValue instanceof Date) {
        result[key] = patchValue as Date;
      } else if (baseValue instanceof RegExp) {
        result[key] = patchValue as RegExp;
      } else if (Array.isArray(baseValue)) {
        result[key] = patchValue as typeof baseValue;
      } else if (baseValue instanceof Map) {
        result[key] = patchValue as typeof baseValue;
      } else if (baseValue instanceof Set) {
        result[key] = patchValue as typeof baseValue;
      } else if (typeof baseValue === 'object' && baseValue !== null) {
        result[key] = applyDeepPatch(baseValue, patchValue as DeepPatch<typeof baseValue>);
      } else {
        result[key] = patchValue as T[K];
      }
    }
  }

  return result;
}
