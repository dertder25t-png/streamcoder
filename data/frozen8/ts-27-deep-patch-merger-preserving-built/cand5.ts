export type DeepPatch<T extends object> = {
  [K in keyof T]?: T[K] extends object ? DeepPatch<T[K]> | T[K] : T[K];
};

export function applyDeepPatch<T extends object>(base: T, patch: DeepPatch<T>): T {
  const result = { ...base } as T;
  for (const key in patch) {
    if (patch.hasOwnProperty(key)) {
      const baseValue = base[key];
      const patchValue = patch[key];
      if (baseValue && patchValue) {
        if (typeof baseValue === 'object' && !Array.isArray(baseValue) && typeof patchValue === 'object' && !Array.isArray(patchValue)) {
          result[key] = applyDeepPatch(baseValue, patchValue);
        } else if (baseValue instanceof Date) {
          result[key] = new Date(patchValue as unknown as string | number);
        } else if (baseValue instanceof RegExp) {
          result[key] = new RegExp(patchValue as unknown as string);
        } else if (baseValue instanceof Map) {
          result[key] = new Map(patchValue as unknown as Iterable<unknown>);
        } else if (baseValue instanceof Set) {
          result[key] = new Set(patchValue as unknown as Iterable<unknown>);
        } else if (typeof baseValue === 'function') {
          result[key] = patchValue as unknown as T[K];
        } else {
          result[key] = patchValue as unknown as T[K];
        }
      } else {
        result[key] = patchValue as unknown as T[K];
      }
    }
  }
  return result;
}
