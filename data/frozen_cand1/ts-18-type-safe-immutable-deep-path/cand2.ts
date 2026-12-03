// Tricky edge cases:
// - Empty path string
// - Path with '__proto__', 'constructor', or 'prototype'
// - Mismatched value type

// Boundary inputs:
// - Object with deeply nested properties
// - Various value types (string, number, boolean, array, nested object)

// Cleanup requirements:
// - Ensure no mutable state is created
// - Handle invalid paths or mismatched types at compile time

export type DotPath<T> = keyof T extends never ? never : T extends object ? (keyof T | `${keyof T}.${DotPath<T[keyof T]>}`) : never;

export type PathValue<T, P extends DotPath<T>> = P extends `${infer K}.${infer R}`
  ? K extends keyof T
    ? R extends DotPath<T[K]>
      ? PathValue<T[K], R>
      : never
    : never
  : P extends keyof T
  ? T[P]
  : never;

export function setByPath<T, P extends DotPath<T>>(obj: T, path: P, value: PathValue<T, P>): T {
  if (path.includes("__proto__") || path.includes("constructor") || path.includes("prototype")) {
    throw new Error("Invalid path");
  }

  const keys = path.split(".");
  let current = obj;
  let i = 0;

  while (i < keys.length - 1) {
    const key = keys[i];
    if (!(key in current)) {
      throw new Error("Invalid path");
    }
    current = current[key];
    i++;
  }

  const lastKey = keys[keys.length - 1];
  if (typeof current[lastKey] !== typeof value) {
    throw new Error("Mismatched value type");
  }

  const result = { ...obj };
  let resultCurrent = result;
  i = 0;

  while (i < keys.length - 1) {
    const key = keys[i];
    resultCurrent[key] = { ...resultCurrent[key] };
    resultCurrent = resultCurrent[key];
    i++;
  }

  resultCurrent[lastKey] = value;
  return result;
}
