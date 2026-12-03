// This function must handle:
// - Self-referential objects (obj.a = obj)
// - Mutually cyclic graphs (obj.a = obj.b and obj.b = obj.a)
// - Symbol-keyed properties
// - Primitives and null without throwing

export function deepFreezeSafe<T>(value: T): Readonly<T> {
  const seen = new WeakSet();

  function freeze(value: any) {
    if (typeof value === "object" && value !== null) {
      if (seen.has(value)) {
        return value;
      }
      seen.add(value);
      if (Array.isArray(value)) {
        value.forEach((item, index) => {
          value[index] = freeze(item);
        });
      } else {
        Object.getOwnPropertySymbols(value).forEach(symbol => {
          value[symbol] = freeze(value[symbol]);
        });
        Object.keys(value).forEach(key => {
          value[key] = freeze(value[key]);
        });
      }
      Object.freeze(value);
    }
    return value;
  }

  return freeze(value) as Readonly<T>;
}
