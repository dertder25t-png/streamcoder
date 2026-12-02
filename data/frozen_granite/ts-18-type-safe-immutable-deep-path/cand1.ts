export type Primitive = string | number | boolean | null;
export type PlainObject = Record<string, Primitive | PlainObject>;

export type DotPath<T> = `${string}.${string}` | string;

type PathValueRecursive<T, P extends string[]> =
  P extends []
    ? T
    : P[0] extends keyof (T extends Record<infer K, infer V> ? T : never)
      ? PathValueRecursive<T[P[0]], P.slice(1)>
      : never;

type PathValue<T, P extends string[]> = PathValueRecursive<T, P>;

export type PathValueDot<T extends PlainObject, Path extends DotPath<T>> =
  Path extends `${infer Head}.${infer Rest}`
    ? Head extends keyof T
      ? PathValue<T[Head], Rest extends string[] ? Rest : []>
      : never
    : Path extends keyof T
      ? T[Path]
      : never;

function validatePath<T extends PlainObject, P extends DotPath<T>>(
  obj: T,
  path: P
): asserts path is P extends `${string}.${string}` ? P : P extends string ? P : never {
  // Runtime safety: reject prototype tampering attempts
  if (path === "__proto__" || path === "constructor" || path === "prototype") {
    throw new Error("Path cannot contain '__proto__', 'constructor', or 'prototype'");
  }

  // Quick primitive path check (non-dot)
  if (path[0] === '.' || path[path.length - 1] === '.') return;

  // Full dot-path validation
  const parts = Array.isArray(path) ? path as string[] : path.split('.');
  if (parts.length === 0) return;

  let current: PlainObject | undefined = obj;
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (part === "__proto__" || part === "constructor" || part === "prototype") {
      throw new Error("Path cannot contain '__proto__', 'constructor', or 'prototype'");
    }
    if (current === undefined || current === null) {
      return; // will cause compile-time mismatch elsewhere
    }
    if (!(part in current) || typeof current[part] !== "object" || current[part] === null) {
      return;
    }
    current = current[part] as PlainObject | undefined;
  }
}

export function setByPath<T extends PlainObject, P extends DotPath<T>>(
  obj: T,
  path: P,
  value: PathValueDot<T, P>
): T {
  validatePath(obj, path);

  // Compile-time type guard for valid paths
  // This function relies on the type system to ensure `value` matches the nested type
  const parts = Array.isArray(path) ? path as string[] : path.split('.');
  const typeAtPath = (): unknown => {
    let current = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      current = current[parts[i]] as PlainObject;
    }
    return current[parts[parts.length - 1]];
  };

  // Immutable update
  function update(current: PlainObject, index: number): PlainObject {
    if (index === parts.length - 1) {
      // Leaf node - create new plain object with updated value
      const parent = (current as any);
      const newLeaf: PlainObject = {};
      if (index > 0) {
        const prev = (parent[parts[index - 1]] as PlainObject);
        for (const key in prev) {
          if (prev.hasOwnProperty(key)) {
            newLeaf[key] = prev[key];
          }
        }
        newLeaf[parts[index]] = value;
      } else {
        // Root level update (path is just the key)
        newLeaf[parts[0]] = value;
      }
      return newLeaf;
    }
    const part = parts[index];
    const parent = (current as any);
    const childExists = part in parent && parent[part] !== null && typeof parent[part] === "object";
    if (!childExists) {
      // Should not happen due to validation
      return current;
    }
    const child = parent[part] as PlainObject;
    const newChild = update(child, index + 1);
    const newParent: PlainObject = {};
    for (const key in parent) {
      if (parent.hasOwnProperty(key)) {
        if (key === part && index < parts.length - 1) {
          newParent[key] = newChild;
        } else {
          newParent[key] = parent[key];
        }
      }
    }
    return newParent;
  }

  const rootUpdate = update(obj as PlainObject, 0);
  return rootUpdate as T;
}
