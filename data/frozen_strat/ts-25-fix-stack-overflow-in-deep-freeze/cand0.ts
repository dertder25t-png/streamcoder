export function deepFreezeSafe<T>(value: T): Readonly<T> {
  const seen = new WeakSet();

  function freeze(value: any) {
    if (typeof value === "object" && value !== null) {
      if (seen.has(value)) {
        return value;
      }
      seen.add(value);
      Object.freeze(value);
      for (const key of Reflect.ownKeys(value)) {
        freeze((value as Record<string | symbol, unknown>)[key]);
      }
    }
    return value;
  }

  return freeze(value) as Readonly<T>;
}
