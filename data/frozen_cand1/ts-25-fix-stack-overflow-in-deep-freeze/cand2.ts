// This function needs to handle cyclic object graphs without causing a maximum call stack error.
// It must also correctly handle symbol-keyed properties and ensure that primitive values and null are returned unchanged.
// Cyclic references should be detected using a WeakSet to avoid infinite recursion.
// Self-referential objects must be handled correctly without throwing errors.

import { isObject } from 'lodash';

export function deepFreezeSafe<T>(value: T): Readonly<T> {
  const seenObjects = new WeakSet();

  function freeze(value: unknown): unknown {
    if (value === null || !isObject(value)) {
      return value;
    }
    if (seenObjects.has(value)) {
      return value;
    }
    seenObjects.add(value);
    if (Array.isArray(value)) {
      value.forEach(freeze);
    } else {
      Object.getOwnPropertySymbols(value).forEach((symbol) => {
        const propValue = (value as Record<string | symbol, unknown>)[symbol];
        (value as Record<string | symbol, unknown>)[symbol] = freeze(propValue);
      });
      Object.keys(value).forEach((key) => {
        const propValue = (value as Record<string, unknown>)[key];
        (value as Record<string, unknown>)[key] = freeze(propValue);
      });
    }
    return Object.freeze(value);
  }

  try {
    return freeze(value) as Readonly<T>;
  } catch (error) {
    if (error instanceof Error) {
      console.error(`Error during deepFreezeSafe: ${error.name}, ${error.message}`);
    } else {
      console.error(`Error during deepFreezeSafe: ${error}`);
    }
    return value;
  } finally {
    seenObjects.clear();
  }
}
