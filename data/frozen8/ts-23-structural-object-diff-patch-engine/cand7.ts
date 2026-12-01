import { isEqual, cloneDeep } from 'lodash';

type PathSegment = string | number;
type Path = PathSegment[];

interface DiffOperation {
  op: 'add' | 'replace' | 'remove';
  path: Path;
  value?: unknown;
}

function computeObjectDiff(before: unknown, after: unknown, path: Path = []): DiffOperation[] {
  const ops: DiffOperation[] = [];

  if (typeof before === 'object' && before !== null && typeof after === 'object' && after !== null) {
    const beforeKeys = Object.keys(before as Record<string, unknown>);
    const afterKeys = Object.keys(after as Record<string, unknown>);

    const addedKeys = afterKeys.filter(key => !beforeKeys.includes(key));
    const removedKeys = beforeKeys.filter(key => !afterKeys.includes(key));
    const commonKeys = beforeKeys.filter(key => afterKeys.includes(key));

    addedKeys.forEach(key => {
      ops.push({ op: 'add', path: [...path, key], value: (after as Record<string, unknown>)[key] });
    });

    removedKeys.forEach(key => {
      ops.push({ op: 'remove', path: [...path, key] });
    });

    commonKeys.forEach(key => {
      const beforeValue = (before as Record<string, unknown>)[key];
      const afterValue = (after as Record<string, unknown>)[key];
      if (!isEqual(beforeValue, afterValue)) {
        ops.push(...computeObjectDiff(beforeValue, afterValue, [...path, key]));
      }
    });
  } else if (before !== after) {
    ops.push({ op: 'replace', path, value: after });
  }

  return ops;
}

function applyObjectDiff(target: unknown, ops: DiffOperation[]): unknown {
  const result = cloneDeep(target);
  ops.forEach(op => {
    const { op: operation, path, value } = op;
    let current = result;
    path.forEach((segment, index) => {
      if (index === path.length - 1) {
        if (operation === 'add') {
          (current as Record<string, unknown>)[segment] = value;
        } else if (operation === 'replace') {
          (current as Record<string, unknown>)[segment] = value;
        } else if (operation === 'remove') {
          delete (current as Record<string, unknown>)[segment];
        }
      } else {
        if (!(segment in current)) {
          (current as Record<string, unknown>)[segment] = {};
        }
        current = (current as Record<string, unknown>)[segment];
      }
    });
  });
  return result;
}

export { computeObjectDiff, applyObjectDiff };
