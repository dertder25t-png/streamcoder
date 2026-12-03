// Tricky edge cases:
// - Handling "__proto__", "constructor", or "prototype" in the path
// - Ensuring the path exists and the value type matches
// - Maintaining structural sharing for untouched branches

// Boundary inputs:
// - Empty object
// - Deeply nested objects
// - Paths with non-existent properties
// - Mismatched value types

// Cleanup requirements:
// - Throw Error for invalid paths or value types
// - Return a new object with the updated value
// - Ensure referential equality for untouched branches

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

  const newObj = { ...obj };
  let currentObj = newObj;
  for (const key of keys) {
    if (key === keys[keys.length - 1]) {
      currentObj[key] = value;
    } else {
      currentObj[key] = { ...currentObj[key] };
      currentObj = currentObj[key] as any;
    }
  }

  return newObj;
}

// @ts-expect-error
setByPath({ a: { b: 1 } }, 'a.b', '2'); // Should fail at compile time

// @ts-expect-error
setByPath({ a: { b: 1 } }, 'a.c', 2); // Should fail at compile time

// @ts-expect-error
setByPath({ a: { b: 1 } }, '__proto__', 2); // Should throw Error

// @ts-expect-error
setByPath({ a: { b: 1 } }, 'constructor', 2); // Should throw Error

// @ts-expect-error
setByPath({ a: { b: 1 } }, 'prototype', 2); // Should throw Error
