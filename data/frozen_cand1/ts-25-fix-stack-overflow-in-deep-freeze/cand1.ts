export function deepFreezeSafe<T>(value: T): Readonly<T> {
  const visited = new WeakSet();

  function freezeValue(val: any): void {
    if (typeof val === "object" && val !== null) {
      if (visited.has(val)) return; // Prevent infinite recursion for cyclic objects
      visited.add(val);
      Object.freeze(val);
      for (const key of Reflect.ownKeys(val)) {
        freezeValue((val as Record<string | symbol, unknown>)[key]);
      }
    }
  }

  freezeValue(value);
  return value;
}
