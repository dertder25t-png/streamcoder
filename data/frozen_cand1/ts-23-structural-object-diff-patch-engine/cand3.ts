// Tricky edge cases:
// - Handling of null values (should differentiate between missing key and key set to null)
// - Dealing with nested objects and arrays
// - Ensuring that paths with dots or slashes round-trip correctly
// - Handling of circular references

import { isEqual, cloneDeep } from 'lodash';

interface DiffOperation {
  type: 'add' | 'replace' | 'remove';
  path: string[];
  value?: any;
}

export function computeObjectDiff(before: any, after: any): DiffOperation[] {
  const diff: DiffOperation[] = [];

  function compare(currentBefore: any, currentAfter: any, path: string[]): void {
    if (!isEqual(currentBefore, currentAfter)) {
      if (!currentBefore) {
        diff.push({ type: 'add', path, value: currentAfter });
      } else if (!currentAfter) {
        diff.push({ type: 'remove', path });
      } else if (typeof currentBefore === 'object' && typeof currentAfter === 'object') {
        for (const key in currentAfter) {
          if (currentAfter.hasOwnProperty(key)) {
            compare(currentBefore[key], currentAfter[key], [...path, key]);
          }
        }
        for (const key in currentBefore) {
          if (currentBefore.hasOwnProperty(key) && !(key in currentAfter)) {
            diff.push({ type: 'remove', path: [...path, key] });
          }
        }
      } else {
        diff.push({ type: 'replace', path, value: currentAfter });
      }
    }
  }

  compare(before, after, []);
  return diff;
}

export function applyObjectDiff(target: any, ops: DiffOperation[]): any {
  const result = cloneDeep(target);

  ops.forEach(op => {
    const { type, path, value } = op;
    let current = result;

    for (let i = 0; i < path.length - 1; i++) {
      const key = path[i];
      if (!current[key]) {
        current[key] = {};
      }
      current = current[key];
    }

    const key = path[path.length - 1];
    if (type === 'add' || type === 'replace') {
      current[key] = value;
    } else if (type === 'remove') {
      delete current[key];
    }
  });

  return result;
}
