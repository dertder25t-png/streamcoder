// Tricky edge cases:
// - Paths containing "__proto__", "constructor", or "prototype" should throw an Error.
// - Invalid dot paths should fail tsc --noEmit.
// - Mismatched value types should fail tsc --noEmit.
// - Updating a nested leaf should return a new object with the updated value while leaving the input object untouched.
// - Untouched sibling branches should retain exact referential equality (structural sharing).

export type DotPath<T> = T extends object ? { [K in keyof T]: `${K & string}` | `${K & string}.${DotPath<T[K]>}` } : '';
export type PathValue<T, P extends DotPath<T>> = P extends `${infer K & string}.${infer Rest}`
  ? K extends keyof T ? PathValue<T[K], Rest> : never
  : P extends keyof T ? T[P] : never;

function setByPath<T, P extends DotPath<T>>(obj: T, path: P, value: PathValue<T, P>): T {
  if (path.includes('__proto__') || path.includes('constructor') || path.includes('prototype')) {
    throw new Error('Invalid path');
  }

  const keys = path.split('.');
  let current = obj;
  let parent: any = null;
  let key: string | number = null;

  try {
    keys.forEach((k, index) => {
      key = k;
      parent = current;
      current = current[k];
    });

    if (typeof parent === 'object' && parent !== null) {
      parent[key] = value;
    }
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to update path ${path}: ${error.message}`);
    }
  }

  return obj;
}
