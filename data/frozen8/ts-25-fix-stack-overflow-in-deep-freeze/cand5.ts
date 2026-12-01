import { isPlainObject, isSymbol } from 'lodash';

export function deepFreezeSafe<T>(value: T): Readonly<T> {
  const visited = new WeakSet();

  function freezeValue(val: any) {
    if (visited.has(val)) return;
    visited.add(val);

    if (isPlainObject(val) || Array.isArray(val)) {
      Object.freeze(val);
      for (const key of Reflect.ownKeys(val)) {
        freezeValue(val[key]);
      }
    }
  }

  freezeValue(value);
  return value;
}
