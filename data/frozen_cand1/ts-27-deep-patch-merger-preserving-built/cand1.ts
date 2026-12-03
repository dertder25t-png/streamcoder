type DeepPatch<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPatch<T[K]> : T[K];
};

function applyDeepPatch<T extends object>(base: T, patch: DeepPatch<T>): T {
  const result = { ...base };
  for (const key in patch) {
    if (patch.hasOwnProperty(key)) {
      if (patch[key] instanceof Date || patch[key] instanceof RegExp || patch[key] instanceof Function) {
        result[key] = patch[key];
      } else if (patch[key] instanceof Map || patch[key] instanceof Set) {
        result[key] = new (patch[key].constructor as new () => any)(patch[key]);
      } else if (Array.isArray(patch[key])) {
        result[key] = patch[key];
      } else if (patch[key] !== undefined && typeof patch[key] === 'object') {
        result[key] = applyDeepPatch(result[key] as object, patch[key] as DeepPatch<T[K]>);
      }
    }
  }
  return result;
}
