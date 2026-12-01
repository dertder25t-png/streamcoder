type DotPath<T> = T extends object ? { [K in keyof T]: `${K & string}` | `${K & string}.${DotPath<T[K]>}` }[keyof T] : '';

type PathValue<T, P extends DotPath<T>> = P extends `${infer K & string}.${infer R}` ? K extends keyof T ? PathValue<T[K], R> : never : P extends keyof T ? T[P] : never;

function setByPath<T, P extends DotPath<T>>(obj: T, path: P, value: PathValue<T, P>): T {
  if (path.includes("__proto__") || path.includes("constructor") || path.includes("prototype")) {
    throw new Error("Invalid path");
  }

  const parts = path.split('.');
  let current: any = obj;
  let parent: any = null;
  let key: string | number = '';

  for (let i = 0; i < parts.length; i++) {
    parent = current;
    key = parts[i];
    if (i === parts.length - 1) {
      current[key] = value;
    } else if (current[key] === undefined) {
      current[key] = {};
    }
    current = current[key];
  }

  return { ...obj, [key]: value };
}
