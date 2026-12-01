import { isEqual, cloneDeep } from 'lodash';

interface DiffOperation {
  path: string[];
  op: 'add' | 'replace' | 'remove';
  value?: any;
}

function computeObjectDiff(before: any, after: any): DiffOperation[] {
  const ops: DiffOperation[] = [];

  function diff(currentBefore: any, currentAfter: any, path: string[]) {
    if (!isEqual(currentBefore, currentAfter)) {
      if (typeof currentBefore === 'object' && currentBefore !== null && typeof currentAfter === 'object' && currentAfter !== null) {
        const beforeKeys = Object.keys(currentBefore);
        const afterKeys = Object.keys(currentAfter);

        // Add operations for keys in after but not in before
        afterKeys.forEach(key => {
          if (!beforeKeys.includes(key)) {
            ops.push({ path: [...path, key], op: 'add', value: currentAfter[key] });
          }
        });

        // Replace operations for keys in both before and after
        beforeKeys.forEach(key => {
          if (afterKeys.includes(key)) {
            if (!isEqual(currentBefore[key], currentAfter[key])) {
              ops.push({ path: [...path, key], op: 'replace', value: currentAfter[key] });
            }
            diff(currentBefore[key], currentAfter[key], [...path, key]);
          } else {
            // Remove operations for keys in before but not in after
            ops.push({ path: [...path, key], op: 'remove' });
          }
        });
      } else {
        // Replace operations for primitive values
        ops.push({ path, op: 'replace', value: currentAfter });
      }
    }
  }

  diff(before, after, []);
  return ops;
}

function applyObjectDiff(target: any, ops: DiffOperation[]): any {
  const result = cloneDeep(target);

  ops.forEach(op => {
    const current = result;
    const { path, op: operation, value } = op;

    path.reduce((acc, curr, index) => {
      if (index === path.length - 1) {
        if (operation === 'add') {
          acc[curr] = value;
        } else if (operation === 'replace') {
          acc[curr] = value;
        } else if (operation === 'remove') {
          delete acc[curr];
        }
      } else {
        acc[curr] = acc[curr] || {};
        return acc[curr];
      }
      return acc;
    }, result);
  });

  return result;
}

export { computeObjectDiff, applyObjectDiff };
