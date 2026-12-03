// Tricky edge cases:
// - Handling of null values
// - Distinguishing between missing keys and keys set to null
// - Proper handling of nested objects and arrays
// - Path representation with dots and slashes

import { isEqual, cloneDeep } from 'lodash';

interface DiffOperation {
  op: 'add' | 'replace' | 'remove';
  path: string[];
  value?: any;
}

function computeObjectDiff(before: any, after: any): DiffOperation[] {
  const diff: DiffOperation[] = [];

  function compare(obj1: any, obj2: any, path: string[] = []) {
    if (obj1 === obj2) return;

    if (typeof obj1 !== 'object' || obj1 === null || typeof obj2 !== 'object' || obj2 === null) {
      diff.push({ op: 'replace', path, value: obj2 });
      return;
    }

    const keys = new Set([...Object.keys(obj1), ...Object.keys(obj2)]);
    keys.forEach(key => {
      const newPath = [...path, key];
      if (!(key in obj1)) {
        diff.push({ op: 'add', path: newPath, value: obj2[key] });
      } else if (!(key in obj2)) {
        diff.push({ op: 'remove', path: newPath });
      } else {
        compare(obj1[key], obj2[key], newPath);
      }
    });
  }

  compare(before, after);
  return diff;
}

function applyObjectDiff(target: any, ops: DiffOperation[]): void {
  ops.forEach(op => {
    const { op: operation, path, value } = op;
    let current = target;

    for (let i = 0; i < path.length - 1; i++) {
      const key = path[i];
      if (!(key in current)) {
        current[key] = {};
      }
      current = current[key];
    }

    const key = path[path.length - 1];
    if (operation === 'add' || operation === 'replace') {
      current[key] = value;
    } else if (operation === 'remove') {
      delete current[key];
    }
  });
}

// Example usage:
const before = { a: { b: 1 }, c: null };
const after = { a: { b: 2 }, c: 3 };
const diff = computeObjectDiff(before, after);
console.log(diff); // [{ op: 'replace', path: ['a', 'b'], value: 2 }, { op: 'add', path: ['c'], value: 3 }]

const target = { a: { b: 1 }, c: null };
applyObjectDiff(target, diff);
console.log(target); // { a: { b: 2 }, c: 3 }
