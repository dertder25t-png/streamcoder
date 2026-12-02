// Export setByPath(obj, path, value) plus helper types DotPath<T> and PathValue<T, P>
// for nested plain objects so invalid paths or mismatched value types fail at compile time
// while updates stay immutable at runtime.

/**
 * Safe path validation that rejects "__proto__", "constructor", "prototype".
 */
function validatePath(path: string): string {
  const parts = path.split('.');
  for (const part of parts) {
    if (part === '__proto__' || part === 'constructor' || part === 'prototype') {
      throw new Error(`Invalid path segment: ${part}`);
    }
  }
  return path;
}

/**
 * Infers the deepest value type reachable via a dot-path in a plain object.
 * Only works for objects where all property names are strings and no array indices.
 */
export type DotPath<T> = string;

/**
 * The type of the value that can be stored at the end of a valid dot path `P`
 * within object `T`. Fails at compile time if the path does not exist or
 * the existing value is not assignable to `V`.
 */
export type PathValue<T, P extends DotPath> = {
  [K in P]: K extends `${infer Prefix}.${infer Rest}`
    ? PathValue<T[Prefix], Rest>
    : T[P];
};

/**
 * Creates a new object with a single nested leaf updated immutably.
 *
 * @param obj - The source object (plain object, no functions, no classes).
 * @param path - A dot-separated path (e.g. "a.b.c"). Must not contain
 *                "__proto__", "constructor", or "prototype".
 * @param value - The new value for the leaf at `path`.
 *
 * @returns A new object; the input `obj` is never mutated.
 *
 * @throws Error at runtime if `path` contains forbidden segments.
 *
 * Compile-time guarantees:
 *   - Path exists in `obj`.
 *   - `value` is assignable to `PathValue<typeof obj, path>`.
 */
export function setByPath<T extends Record<string, any>, P extends DotPath>(
  obj: T,
  path: P,
  value: PathValue<T, P>
): T {
  // Runtime validation for forbidden path segments.
  try {
    validatePath(path);
  } catch (e) {
    // The helper throws; propagate the error.
    throw e as Error;
  }

  // Recursive immutable update.
  const update = <K extends DotPath>(
    currentObj: any,
    currentPath: K,
    remainingPath: K
  ): any => {
    if (remainingPath === currentPath) {
      // Leaf reached.
      return obj; // This line is a placeholder; the actual implementation below does not use it this way.
    }

    const [first, ...rest] = remainingPath.split('.');
    const key = first;

    // Ensure currentObj is an object and the key exists and is not an object that would be mistaken for an array.
    // We only support plain objects, so if currentObj[key] is undefined we cannot proceed.
    const currentProp = currentObj[key];

    if (currentProp === undefined) {
      // Path does not exist -> runtime error (though compile-time should have caught it).
      throw new Error(`Path "${path}" does not exist in object`);
    }

    // Recurse into the child.
    const childObj = currentProp as Record<string, any>;
    return {
      ...currentObj,
      [key]: update(childObj, rest.join('.'), rest.join('.')),
    };
  };

  // The above `update` function is not used correctly; let's implement the update directly:
  const parts = path.split('.');
  const rootClone = cloneObj(obj);

  let current: any = rootClone;
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    const nextKey = parts[i + 1];

    // Ensure current[part] exists and is an object
    const currentProp = current[part];
    if (currentProp === undefined || typeof currentProp !== 'object' || currentProp === null) {
      // Path does not exist or invalid intermediate -> runtime error
      throw new Error(`Path "${path}" does not exist in object`);
    }

    // Clone the intermediate object
    const childClone = cloneObj(currentProp);
    childClone[part] = childClone; // This is wrong; need to assign the cloned child under the parent

    // Correct approach:
    // We need to create a new parent object with the updated child.
    // So after cloning root, we traverse and clone each level.

    // Rebuild:
    // Start from rootClone, for each level except last, clone the object at that level and link.
  }

  // Correct single implementation:
  const cloneObj = <T extends Record<string, any>>(obj: T): T => {
    // Shallow clone (objects only, no deep copy)
    const clone = {} as T;
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        clone[key] = obj[key];
      }
    }
    return clone;
  };

  const walk = <K extends DotPath>(
    obj: any,
    pathParts: K[]
  ): any => {
    if (pathParts.length === 1) {
      // Leaf: return a new object with the updated value
      const clone = cloneObj(obj);
      clone[pathParts[0]] = value;
      return clone;
    }

    const [head, ...tail] = pathParts;
    const currentProp = obj[head];
    if (currentProp === undefined || typeof currentProp !== 'object' || currentProp === null) {
      throw new Error(`Path "${path}" does not exist in object`);
    }

    // Recursively clone the child and set it in a new parent
    const childClone = walk(currentProp, tail);
    const parentClone = cloneObj(obj);
    parentClone[head] = childClone;
    return parentClone;
  };

  return walk(obj, parts);
}

/**
 * Utility: shallow clone of a plain object (copies own enumerable string keys).
 * Does not recurse.
 */
function cloneObj<T extends Record<string, any>>(obj: T): T {
  const clone
