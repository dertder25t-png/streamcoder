type DeepPatch<T> = {
  [K in keyof T]?: T[K] extends object
    ? T[K] extends Date | RegExp | Function | Map<any, any> | Set<any>
      ? T[K]
      : DeepPatch<T[K]>
    : T[K];
};

export function applyDeepPatch<T extends object>(base: T, patch: DeepPatch<T>): T {
  const result: T = Array.isArray(base) ? [...base] : { ...base };

  for (const key in patch) {
    if (patch.hasOwnProperty(key)) {
      const value = patch[key];
      if (value !== undefined) {
        if (typeof value === 'object' && value !== null) {
          if (value instanceof Date || value instanceof RegExp || typeof value === 'function' || value instanceof Map || value instanceof Set) {
            (result as any)[key] = value;
          } else {
            (result as any)[key] = applyDeepPatch((result as any)[key], value);
          }
        } else {
          (result as any)[key] = value;
        }
      }
    }
  }

  return result;
}
