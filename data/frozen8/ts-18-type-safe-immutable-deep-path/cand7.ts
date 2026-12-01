type DotPath<T> = T extends object ? { [K in keyof T]: `${K & string}` | `${K & string}.${DotPath<T[K]>}` }[keyof T] : '';

type PathValue<T, P extends DotPath<T>> = P extends `${infer K & string}.${infer R}`
  ? K extends keyof T ? PathValue<T[K], R> : never
  : P extends keyof T ? T[P] : never;

function setByPath<T, P extends DotPath<T>>(obj: T, path: P, value: PathValue<T, P>): T {
  if (typeof path !== 'string' || path.includes('__proto__') || path.includes('constructor') || path.includes('prototype')) {
    throw new Error('Invalid path');
  }

  const keys = path.split('.');
  const lastKey = keys[keys.length - 1];
  const parentPath = keys.slice(0, -1).join('.');
  const parent = parentPath ? getNestedObject(obj, parentPath) : obj;

  if (parent === undefined) {
    throw new Error('Invalid path');
  }

  if (typeof parent[lastKey] !== typeof value) {
    throw new Error('Type mismatch');
  }

  const newParent = { ...parent };
  newParent[lastKey] = value;

  return obj;
}

function getNestedObject(obj: any, path: string): any {
  return path.split('.').reduce((acc, key) => acc[key], obj);
}

// @ts-expect-error
setByPath({ a: { b: { c: 1 } } }, 'a.b.c', 'string'); // Type mismatch
// @ts-expect-error
setByPath({ a: { b: { c: 1 } } }, 'a.b.c', undefined); // Mismatched type, should be a number
// @ts-expect-error
setByPath({ a: { b: { c: 1 } } }, 'a.b.__proto__', 2); // Invalid path
// @ts-expect-error
setByPath({ a: { b: { c: 1 } } }, 'a.b.constructor', 2); // Invalid path
// @ts-expect-error
setByPath({ a: { b: { c: 1 } } }, 'a.b.prototype', 2); // Invalid path
