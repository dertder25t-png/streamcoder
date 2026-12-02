export function deepFreezeSafe<T>(value: T): Readonly<T> {
  const visited = new WeakSet();

  function freezeValue(val: any): void {
    if (typeof val === "object" && val !== null) {
      if (visited.has(val)) return; // Prevent infinite recursion
      visited.add(val);

      if (Array.isArray(val)) {
        for (let i = 0; i < val.length; i++) {
          freezeValue(val[i]);
        }
      } else {
        for (const key of Reflect.ownKeys(val)) {
          freezeValue(val[key]);
        }
      }

      Object.freeze(val);
    }
  }

  freezeValue(value);
  return value;
}
