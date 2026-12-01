import { isObject } from 'lodash-es';

export function pickDefinedKeys<T extends object, K extends keyof T>(
  source: T,
  keys: readonly K[],
): Pick<T, K> {
  const result = {} as Pick<T, K>;
  for (const key of keys) {
    if (key in source && source[key] !== undefined) {
      result[key] = source[key];
    }
  }
  return result;
}

// Helper function to check if a value is an object
function isObject(value: any): value is object {
  return value !== null && typeof value === 'object';
}
