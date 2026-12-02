type IsPrimitive<T> = T extends string | number | boolean | null | undefined ? true : false;

type NonObject<T> = IsPrimitive<T> | T extends object ? false : never;

type PrimitiveValueOf<T extends string | number | boolean | null | undefined> = T;

type DotPathSegments<T extends string> = T extends `${infer P}.${infer Rest}` ? [P] as any[] | [] : [T as any];

type DeepReadonly<T> = T extends NonObject<infer U> ? U : Readonly<DeepReadonly<U>>;

type PathValue<T, P extends string> = P extends DotPathSegments<infer Segments>
  ? Segments.length === 0
        ? T
        : Segments[0] extends keyof T
          ? PathValue<T[Segments[0]], Segments.slice(1)>
          : NonObject<T[Segments[0]>] extends undefined
            ? PathValue<NonObject<T>, Segments.slice(1)>
            : never
  : NonObject<T>;

type DotPath<T extends string> = T extends `${infer P}.${infer Rest}` ? DotPath<Rest> : T;

function isPrimitive(v: unknown): v is string | number | boolean | null | undefined {
  return typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean' || v === null || v === undefined;
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function setValue<T>(obj: T, path: string, value: unknown): T {
  if (path.includes('.')) {
    const parts = path.split('.');
    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      if (obj[part] === undefined) return obj; // cannot descend
      obj = obj[part] as any;
    }
  }
  return obj as T;
}

function setByPath<T extends object, P extends string>(obj: T, path: P, value: PathValue<T, P>): T;
function setByPath<T extends object>(obj: T, path: string, value: unknown): T;
function setByPath(obj: unknown, path: string, value: unknown): unknown {
  // Runtime safety: reject __proto__, constructor, prototype
  if (path.includes('__proto__')) throw new Error('__proto__ is forbidden');
  if (path.includes('constructor')) throw new Error('constructor is forbidden');
  if (path.includes('prototype')) throw new Error('prototype is forbidden');

  if (typeof obj !== 'object' || obj === null) {
    return obj as unknown; // leaf? path must be empty, handled below
  }

  const parts = path.split('.');
  if (parts.length === 0) return obj as unknown;

  // Validate each part is not special
  if (parts.some(p => p === '__proto__' || p === 'constructor' || p === 'prototype')) {
    throw new Error('__proto__ or constructor or prototype is forbidden');
  }

  // Walk immutable clone
  const clone = Array.isArray(obj) ? [...obj] : { ...obj };
  let current: any = clone;

  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    if (current[part] === undefined || typeof current[part] !== 'object' || current[part] === null) {
      // cannot continue; return original (no change) or maybe create? spec says invalid path fails compile, runtime may throw? We'll return original.
      return obj as unknown;
    }
    // clone the nested object
    current[part] = Array.isArray(current[part]) ? [...current[part]] : { ...current[part] };
    current = current[part];
  }

  const lastPart = parts[parts.length - 1];
  const lastCurrent = current;
  // Ensure type matches PathValue
  // runtime cannot enforce exact type, but compile does.
  lastCurrent[lastPart] = value;

  return clone;
}

export type DotPath<T extends string> = T;
export type PathValue<T, P extends string> = P extends DotPath<infer Segments> ? Segments.length === 0 ? T : Segments[0] extends keyof T ? PathValue<T[Segments[0]], Segments.slice(1, 1)> : never : never;
export { setByPath };
