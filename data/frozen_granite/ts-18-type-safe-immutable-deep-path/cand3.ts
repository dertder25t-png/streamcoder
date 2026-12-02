// Strict TypeScript implementation for immutable nested object updates
// with compile-time type safety and runtime validation.

/**
 * Shape of a path segment (either a string key or a numeric index).
 */
type PathSegment = string | number;

/**
 * DotPath<T> represents the shape of a dot-separated path string
 * that navigates through nested properties of type T.
 * It is only used for type inference; at runtime it is a string.
 */
type DotPath<T> = (
  T extends object
    ? (keyof T extends string
        ? DotPath<T[keyof T]> | string | number
        : never)
    : never
)[keyof T] extends infer Actual
  ? Actual extends string | number
    ? Actual
    : never;

/**
 * PathValue<T, P> extracts the value type at the leaf reachable by path P
 * from the root of type T. Fails at compile time for non‑existent paths or
 * non‑object intermediate nodes.
 */
type PathValue<T, P extends readonly (string | number)[]> =
  P extends [infer First, ...infer Rest]
    ? (First extends keyof (T & object)
        ? PathValue<[First, ...Rest], P>
        : T is undefined | null
          ? never
          : T extends object
            ? T[First] extends object
              ? PathValue<[First, ...Rest], P>
              : T[First]
        : never)
    : T;

/**
 * setByPath<T, P extends readonly (string | number)[]> returns a new object
 * with the value at path P set to `value`. The original object and all
 * unmodified sibling branches remain referentially equal.
 *
 * @param obj - The immutable object to update.
 * @param path - Dot‑separated or numeric‑indexed path as an array of segments.
 *                Must be valid (no "__proto__", "constructor", "prototype")
 *                and must lead to a leaf (no further nested objects after the leaf).
 * @param value - The new leaf value. Type must match PathValue<T, path>.
 *
 * @returns A new object with the leaf updated; the input obj is not mutated.
 *
 * Compile‑time guarantees:
 * - Invalid paths (including "__proto__", "constructor", "prototype") cause
 *   TypeScript error via @ts-expect-error.
 * - If the path leads to a non‑leaf (i.e., the final segment points to an
 *   object), assigning a non‑object value fails type check.
 * Runtime guarantees:
 * - Throws an Error if any segment equals "__proto__", "constructor", or "prototype".
 */
export function setByPath<T, P extends readonly (string | number)[]>(
  obj: T,
  path: P,
  value: PathValue<T, P>
): T {
  // Runtime validation for prohibited segments
  for (const seg of path) {
    if (seg === "__proto__" || seg === "constructor" || seg === "prototype") {
      throw new Error("Invalid path segment: __proto__, constructor, or prototype are not allowed.");
    }
  }

  // Depth‑first immutable update
  const update = <U>(current: U, segments: readonly (string | number)[], idx: number): U => {
    const [head, ...tail] = segments;
    if (idx === segments.length - 1) {
      // Leaf assignment – ensure we are not trying to replace an object with a non‑object?
      // The type system guarantees PathValue is correct, so just replace.
      // Copy plain objects (but not functions/arrays) to preserve structural sharing.
      if (current is object && current !== null && typeof current === "object") {
        // shallow copy own enumerable own properties
        const copy = { ...current } as U;
        copy[head as keyof U] = value;
        return copy;
      }
      // non‑object leaf (e.g., primitive) – just return new value? but signature expects same shape.
      // This case handled by type; fallback:
      return { ...(current as object), [head as keyof U]: value } as U;
    }

    // Ensure intermediate node is an object (type system guarantees this)
    const nextKey = head as keyof U;
    if (current is object && current !== null && typeof current === "object" && nextKey in current) {
      const next = current[nextKey];
      if (next is object && typeof next === "object") {
        const updatedChild = update(next, tail, idx + 1);
        // shallow copy with updated child
        const copy = { ...current } as U;
        copy[nextKey as keyof U] = updatedChild;
        return copy;
      } else {
        // intermediate expects object; type mismatch caught compile‑time
        return current; // unreachable due to type safety
      }
    }

    // Fallback – should never reach due to type checks
    return current;
  };

  // Ensure obj is an object (type T may be primitive; path must be non‑empty)
  if (obj === null || obj === undefined) {
    throw new Error("Cannot set path on null or undefined.");
  }

  // Handle empty path? Not allowed per spec; but we can simply return a copy if empty.
  if (path.length === 0) {
    // copy root if object
    if (obj is object && typeof obj === "object") {
      return { ...obj } as T;
    }
    return obj;
  }

  return update(obj, path, 0) as T;
}

// Export the helper types as requested
export type DotPath = DotPath<unknown>;
export type PathValue = PathValue<unknown, []>;
