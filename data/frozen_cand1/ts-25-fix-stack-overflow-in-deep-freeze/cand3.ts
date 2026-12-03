// This function must handle:
// - Self-referential and mutually cyclic graphs
// - Symbol-keyed properties
// - Primitives and null without throwing

import { isPlainObject } from 'lodash-es';

export function deepFreezeSafe<T>(value: T): Readonly<T> {
  const seen = new WeakSet();

  function isCyclic(value: unknown): boolean {
    return seen.has(value);
  }

  function freezeValue(value: unknown): void {
    if (typeof value === 'object' && value !== null) {
      if (isCyclic(value)) return;
      seen.add(value);
      if (isPlainObject(value)) {
        Object.freeze(value);
        for (const key of Reflect.ownKeys(value)) {
          freezeValue((value as Record<string | symbol, unknown>)[key]);
        }
      }
    }
  }

  try {
    freezeValue(value);
  } catch (error) {
    if (error instanceof Error) {
      console.error(`Error during deepFreezeSafe: ${error.name} - ${error.message}`);
    } else {
      console.error('Error during deepFreezeSafe: Unknown error');
    }
  }

  return value;
}
