function isSafeKey(key: string): boolean {
  return !['__proto__', 'constructor', 'prototype'].includes(key);
}

export type DotPath<T> = T extends Record<string, any>
  ? { [K in keyof T]: DotPath<T[K]> }[keyof T] | (keyof T & string)
  : never;

export type PathValue<T, P> = P extends `${infer K}.${infer R}`
  ? K extends keyof T
    ? PathValue<T[K], R>
    : never
  : P extends keyof T
  ? T[P]
  : never;

export function setByPath<T, P extends DotPath<T>>(
  obj: T,
  path: P,
  value: PathValue<T, P>
): T {
  if (typeof path !== 'string') {
    throw new Error('Path must be a string');
  }

  const parts = path.split('.');
  let current: any = obj;
  let parent: any = null;
  let key: string | number = null;

  for (const part of parts) {
    if (!isSafeKey(part)) {
      throw new Error(`Unsafe key: ${part}`);
    }
    if (current === null || current === undefined) {
      throw new Error(`Invalid path: ${path}`);
    }
    parent = current;
    key = part;
    current = current[part];
  }

  if (parent === null || key === null) {
    throw new Error(`Invalid path: ${path}`);
  }

  const newObj = { ...obj };
  const newParent = { ...parent };
  newParent[key] = value;
  newObj[parts[0]] = newParent;

  return newObj;
}
