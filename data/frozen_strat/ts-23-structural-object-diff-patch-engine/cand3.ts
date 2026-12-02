import { isPlainObject } from 'lodash';

type Path = (string | number)[];

interface AddOperation {
  type: 'add';
  path: Path;
  value: unknown;
}

interface ReplaceOperation {
  type: 'replace';
  path: Path;
  value: unknown;
}

interface RemoveOperation {
  type: 'remove';
  path: Path;
}

type Operation = AddOperation | ReplaceOperation | RemoveOperation;

function get(target: unknown, path: Path): unknown {
  return path.reduce((acc, key) => acc && (key in acc ? acc[key] : undefined), target);
}

function set(target: Record<string, unknown>, path: Path, value: unknown): void {
  const lastKey = path.pop();
  if (lastKey !== undefined) {
    target[lastKey] = value;
  }
}

function remove(target: Record<string, unknown>, path: Path): void {
  const lastKey = path.pop();
  if (lastKey !== undefined && lastKey in target) {
    delete target[lastKey];
  }
}

function computeObjectDiff(before: unknown, after: unknown): Operation[] {
  if (before === after) {
    return [];
  }

  if (Array.isArray(before) && Array.isArray(after)) {
    return before.map((value, index) => computeObjectDiff(value, after[index])).flat();
  }

  if (isPlainObject(before) && isPlainObject(after)) {
    const ops: Operation[] = [];
    for (const key in before) {
      if (!(key in after)) {
        ops.push({ type: 'remove', path: [key] });
      } else {
        ops.push(...computeObjectDiff(before[key], after[key], [key]));
      }
    }
    for (const key in after) {
      if (!(key in before)) {
        ops.push({ type: 'add', path: [key], value: after[key] });
      }
    }
    return ops;
  }

  return [{ type: 'replace', path: [], value: after }];
}

function applyObjectDiff(target: unknown, ops: Operation[]): void {
  if (Array.isArray(target) && Array.isArray(ops)) {
    target.forEach((value, index) => applyObjectDiff(value, ops.filter(op => op.path[0] === index).map(op => ({ ...op, path: op.path.slice(1) }))));
  } else if (isPlainObject(target) && Array.isArray(ops)) {
    ops.forEach(op => {
      switch (op.type) {
        case 'add':
          set(target as Record<string, unknown>, op.path, op.value);
          break;
        case 'replace':
          set(target as Record<string, unknown>, op.path, op.value);
          break;
        case 'remove':
          remove(target as Record<string, unknown>, op.path);
          break;
        default:
          throw new Error(`Unsupported operation type: ${op.type}`);
      }
    });
  }
}

export { computeObjectDiff, applyObjectDiff };
