type DotPath<T> = T extends object ? {
  [K in keyof T]: K extends string ? T[K] extends object ? `${K}.${DotPath<T[K]>}` : K
  : never
}[keyof T] : never;

type PathValue<T, P extends DotPath<T>> = P extends `${infer K}.${infer Rest}`
  ? K extends keyof T ? T[K] extends object ? PathValue<T[K], Rest>
  : never
  : never
  : P extends keyof T ? T[P] : never;

function setByPath<T, P extends DotPath<T>>(obj: T, path: P, value: PathValue<T, P>): T {
  if (path.includes("__proto__") || path.includes("constructor") || path.includes("prototype")) {
    throw new Error("Invalid path");
  }

  const parts = path.split('.');
  const lastPart = parts.pop()!;
  let current = obj;

  for (const part of parts) {
    if (!(part in current)) {
      throw new Error("Invalid path");
    }
    if (typeof current[part] !== 'object' || current[part] === null) {
      throw new Error("Invalid path");
    }
    current = current[part] as any;
  }

  if (typeof current[lastPart] !== typeof value) {
    throw new Error("Mismatched value type");
  }

  return {
    ...obj,
    [lastPart]: value
  };
}

// Example usage
interface User {
  name: string;
  age: number;
  address: {
    street: string;
    city: string;
  };
}

const user: User = {
  name: "John",
  age: 30,
  address: {
    street: "123 Elm St",
    city: "Somewhere"
  }
};

const updatedUser = setByPath(user, "address.city", "Anywhere");
console.log(updatedUser);
// Output: { name: 'John', age: 30, address: { street: '123 Elm St', city: 'Anywhere' } }

// @ts-expect-error
const invalidPathUser = setByPath(user, "address.zipCode", "12345");

// @ts-expect-error
const invalidTypeUser = setByPath(user, "age", "thirty");
