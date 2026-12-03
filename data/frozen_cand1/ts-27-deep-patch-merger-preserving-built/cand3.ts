// This module provides a utility type DeepPatch<T> and a function applyDeepPatch<T extends object>(base: T, patch: DeepPatch<T>): T
// for recursively merging plain objects while treating Date, RegExp, Map, Set, functions, and arrays as atomic replacements.

import { isPlainObject, isDate, isRegExp, isFunction, isMap, isSet, isArray } from 'lodash-es';

type DeepPatch<T> = T extends object ? { [K in keyof T]?: DeepPatch<T[K]> } : T;

export function applyDeepPatch<T extends object>(base: T, patch: DeepPatch<T>): T {
  const result = { ...base };

  for (const key in patch) {
    if (patch[key] === undefined) {
      delete result[key];
    } else if (isPlainObject(base[key]) && isPlainObject(patch[key])) {
      result[key] = applyDeepPatch(base[key], patch[key]);
    } else if (isDate(patch[key])) {
      result[key] = new Date(patch[key]);
    } else if (isRegExp(patch[key])) {
      result[key] = new RegExp(patch[key]);
    } else if (isMap(patch[key])) {
      result[key] = new Map(patch[key]);
    } else if (isSet(patch[key])) {
      result[key] = new Set(patch[key]);
    } else if (isFunction(patch[key])) {
      result[key] = patch[key];
    } else if (isArray(patch[key])) {
      result[key] = [...patch[key]];
    } else {
      result[key] = patch[key];
    }
  }

  return result;
}
