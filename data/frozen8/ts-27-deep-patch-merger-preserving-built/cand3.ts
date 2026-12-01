type DeepPatch<T> = {
  [K in keyof T]?: T[K] extends object
    ? T[K] extends Date | RegExp | Function | Array<any> | Map<any, any> | Set<any>
      ? T[K]
      : DeepPatch<T[K]>
    : T[K];
};

export function applyDeepPatch<T extends object>(base: T, patch: DeepPatch<T>): T {
  const result: T = { ...base } as T;

  function merge(obj: any, patchObj: any): void {
    for (const key in patchObj) {
      if (patchObj.hasOwnProperty(key)) {
        const value = patchObj[key];
        if (value instanceof Date || value instanceof RegExp || value instanceof Function || value instanceof Array || value instanceof Map || value instanceof Set) {
          obj[key] = value;
        } else if (typeof value === 'object' && value !== null) {
          if (!obj[key] || typeof obj[key] !== 'object') {
            obj[key] = Array.isArray(value) ? [] : {};
          }
          merge(obj[key], value);
        }
      }
    }
  }

  merge(result, patch);
  return result;
}
