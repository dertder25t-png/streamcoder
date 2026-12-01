export function deepFreezeSafe<T>(value: T): Readonly<T> {
  const seen = new WeakSet();

  function isPrimitiveOrNull(val: any): val is Primitive | null {
    return val === null || typeof val !== 'object';
  }

  function deepFreeze(val: any): void {
    if (seen.has(val) || isPrimitiveOrNull(val)) return;
    seen.add(val);
    if (Array.isArray(val)) {
      for (let i = 0; i < val.length; i++) {
        deepFreeze(val[i]);
      }
    } else {
      for (const key of Reflect.ownKeys(val)) {
        deepFreeze((val as Record<string | symbol, unknown>)[key]);
      }
    }
    Object.freeze(val);
  }

  deepFreeze(value);
  return value as Readonly<T>;
}
