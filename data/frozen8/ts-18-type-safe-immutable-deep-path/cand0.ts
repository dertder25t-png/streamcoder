type DotPath<T> = T extends object ? { [K in keyof T]: `${K & string}` | `${K & string}.${DotPath<T[K]>}` }[keyof T] : '';

type PathValue<T, P extends DotPath<T>> = P extends `${infer K & string}.${infer R}`
  ? K extends keyof T
    ? PathValue<T[K], R>
    : never
  : P extends keyof T
  ? T[P]
  : never;

function setByPath<T, P extends DotPath<T>>(obj: T, path: P, value: PathValue<T, P>): T {
  if (path.includes('__proto__') || path.includes('constructor') || path.includes('prototype')) {
    throw new Error('Invalid path');
  }

  const keys = path.split('.');
  let current = obj;
  let lastKey = '';

  for (const key of keys) {
    if (key === keys[keys.length - 1]) {
      lastKey = key;
      break;
    }
    if (!(key in current)) {
      throw new Error('Invalid path');
    }
    current = current[key] as any;
  }

  if (typeof current[lastKey] !== typeof value) {
    throw new Error('Mismatched value type');
  }

  return {
    ...obj,
    [lastKey]: value,
  };
}

export { setByPath, DotPath, PathValue };
