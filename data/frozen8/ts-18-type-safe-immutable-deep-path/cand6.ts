type DotPath<T> = T extends object ? { [K in keyof T]: `${K & string}` | `${K & string}.${DotPath<T[K]>}` }[keyof T] : '';
type PathValue<T, P extends DotPath<T>> = P extends `${infer K}.${infer R}` ? PathValue<T[K], R> : T[P & keyof T];

function setByPath<T, P extends DotPath<T>>(obj: T, path: P, value: PathValue<T, P>): T {
  if (typeof path !== 'string' || path.includes('__proto__') || path.includes('constructor') || path.includes('prototype')) {
    throw new Error('Invalid path');
  }

  const keys = path.split('.');
  const lastKey = keys[keys.length - 1];
  const parentPath = keys.slice(0, -1).join('.');
  const parent = parentPath ? setByPath(obj, parentPath as DotPath<T>, { ...getByPath(obj, parentPath as DotPath<T>) }) : obj;

  return {
    ...parent,
    [lastKey]: value,
  };
}

function getByPath<T, P extends DotPath<T>>(obj: T, path: P): PathValue<T, P> {
  if (typeof path !== 'string' || path.includes('__proto__') || path.includes('constructor') || path.includes('prototype')) {
    throw new Error('Invalid path');
  }

  const keys = path.split('.');
  return keys.reduce((acc, key) => acc[key as keyof typeof acc], obj);
}

export { setByPath, DotPath, PathValue };
