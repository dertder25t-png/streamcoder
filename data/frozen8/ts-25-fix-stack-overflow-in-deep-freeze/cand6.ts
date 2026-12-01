export function deepFreezeSafe<T>(value: T): Readonly<T> {
  const seen = new WeakSet();

  function isObjectOrArray(value: any): value is object | any[] {
    return typeof value === "object" && value !== null;
  }

  function freezeObject(obj: object | any[]): void {
    if (seen.has(obj)) return;
    seen.add(obj);
    Object.freeze(obj);
    for (const key of Reflect.ownKeys(obj)) {
      if (isObjectOrArray((obj as Record<string, unknown>)[key])) {
        freezeObject((obj as Record<string, unknown>)[key]);
      }
    }
  }

  if (isObjectOrArray(value)) {
    freezeObject(value);
  }

  return value;
}
