type DotPath<T> = T extends object ? { [K in keyof T]: `${K & string}` | `${K & string}.${DotPath<T[K]>}` }[keyof T] : never;

type PathValue<T, P extends DotPath<T>> = P extends `${infer K}.${infer R}` ? K extends keyof T ? R extends DotPath<T[K]> ? PathValue<T[K], R> : never : never : P extends keyof T ? T[P] : never;

function setByPath<T, P extends DotPath<T>>(obj: T, path: P, value: PathValue<T, P>): T {
  if (path.includes("__proto__") || path.includes("constructor") || path.includes("prototype")) {
    throw new Error("Invalid path");
  }

  const keys = path.split('.');
  let current: any = obj;
  const lastKey = keys[keys.length - 1];

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    if (!(key in current) || typeof current[key] !== 'object') {
      throw new Error("Invalid path");
    }
    current = current[key];
  }

  const newObject = { ...obj };
  current[lastKey] = value;
  return newObject;
}

// Test cases
const obj = { a: { b: { c: 1 } } };

const newObj1 = setByPath(obj, 'a.b.c', 2);
console.log(newObj1.a.b.c); // 2
console.log(obj.a.b.c); // 1

const newObj2 = setByPath(obj, 'a.b.d', 3); // Error: Invalid path
const newObj3 = setByPath(obj, '__proto__', 4); // Error: Invalid path
