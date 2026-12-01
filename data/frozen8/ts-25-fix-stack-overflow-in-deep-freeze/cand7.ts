export function deepFreezeSafe<T>(value: T): Readonly<T> {
  const frozenValues = new WeakSet();

  function freeze(value: any) {
    if (typeof value === "object" && value !== null) {
      if (frozenValues.has(value)) return value;
      frozenValues.add(value);
      if (Array.isArray(value)) {
        value.forEach(freeze);
      } else {
        Object.getOwnPropertySymbols(value).forEach((key) => {
          freeze(value[key]);
        });
        Object.keys(value).forEach((key) => {
          freeze(value[key]);
        });
      }
      Object.freeze(value);
    }
    return value;
  }

  return freeze(value) as Readonly<T>;
}
