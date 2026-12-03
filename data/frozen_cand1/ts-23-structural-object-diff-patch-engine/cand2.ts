// Tricky edge cases:
// - Distinguishing between a missing key and a key explicitly set to null
// - Handling keys with dots or slashes in paths (e.g., "a.b")
// - Ensuring deep equality without mutating the original object
// - Handling nested plain object pairs

import { isPlainObject } from 'lodash';

function computePathValue(obj: Record<string, any>, path: string[]): any {
  return path.reduce((acc, key) => acc[key], obj);
}

function setPathValue(obj: Record<string, any>, path: string[], value: any): void {
  const lastKey = path.pop()!;
  const parent = path.reduce((acc, key) => acc[key], obj);
  parent[lastKey] = value;
}

function getDiff(before: any, after: any, path: string[] = []): any {
  if (before === after) return null;

  if (isPlainObject(before) && isPlainObject(after)) {
    const diff: Record<string, any> = {};
    for (const key in after) {
      if (key in before) {
        const nestedDiff = getDiff(before[key], after[key], [...path, key]);
        if (nestedDiff !== null) {
          diff[key] = nestedDiff;
        }
      } else {
        diff[key] = after[key];
      }
    }
    for (const key in before) {
      if (!(key in after)) {
        diff[key] = null;
      }
    }
    return Object.keys(diff).length > 0 ? diff : null;
  } else {
    return after;
  }
}

export function computeObjectDiff(before: any, after: any): any {
  return getDiff(before, after);
}

export function applyObjectDiff(target: any, ops: any): void {
  const applyOp = (op: any, path: string[]): void => {
    const value = computePathValue(target, path);
    if (op === null) {
      setPathValue(target, path, undefined);
    } else if (isPlainObject(value) && isPlainObject(op)) {
      applyObjectDiff(value, op);
    } else {
      setPathValue(target, path, op);
    }
  };

  if (isPlainObject(ops)) {
    for (const key in ops) {
      applyOp(ops[key], [key]);
    }
  } else {
    applyOp(ops, []);
  }
}
