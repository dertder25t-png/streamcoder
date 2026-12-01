import { isEqual } from 'lodash-es';

type Path = (string | number)[];
type Op = { path: Path; op: 'add' | 'replace' | 'remove'; value?: unknown };

function computeObjectDiff(before: unknown, after: unknown): Op[] {
  const result: Op[] = [];

  function diff(obj1: unknown, obj2: unknown, path: Path) {
    if (isEqual(obj1, obj2)) return;

    if (typeof obj1 !== 'object' || obj1 === null || typeof obj2 !== 'object' || obj2 === null) {
      result.push({ path, op: 'replace', value: obj2 });
      return;
    }

    for (const key in obj2) {
      if (obj2.hasOwnProperty(key)) {
        const newPath = [...path, key];
        if (!obj1.hasOwnProperty(key)) {
          result.push({ path: newPath, op: 'add', value: (obj2 as Record<string, unknown>)[key] });
        } else {
          diff((obj1 as Record<string, unknown>)[key], (obj2 as Record<string, unknown>)[key], newPath);
        }
      }
    }

    for (const key in obj1) {
      if (obj1.hasOwnProperty(key) && !obj2.hasOwnProperty(key)) {
        result.push({ path: [...path, key], op: 'remove' });
      }
    }
  }

  diff(before, after, []);
  return result;
}

function applyObjectDiff(target: unknown, ops: Op[]): unknown {
  const result = { ...target };

  ops.forEach(op => {
    const { path, op: operation, value } = op;
    let current = result;

    for (let i = 0; i < path.length - 1; i++) {
      const key = path[i];
      if (!current.hasOwnProperty(key)) {
        current[key] = {};
      }
      current = current[key as keyof typeof current];
    }

    const lastKey = path[path.length - 1];
    if (operation === 'add') {
      current[lastKey] = value;
    } else if (operation === 'replace') {
      current[lastKey] = value;
    } else if (operation === 'remove') {
      delete current[lastKey];
    }
  });

  return result;
}
