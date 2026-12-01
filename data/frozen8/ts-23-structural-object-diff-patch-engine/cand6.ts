type JSONValue = string | number | boolean | null | { [key: string]: JSONValue } | JSONValue[];

type DiffOperation = 'add' | 'replace' | 'remove';

interface DiffPath {
  type: DiffOperation;
  path: string[];
  value?: JSONValue;
}

function isJSONValue(value: unknown): value is JSONValue {
  return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean' || value === null || (typeof value === 'object' && value !== null) || Array.isArray(value);
}

function computeObjectDiff(before: JSONValue, after: JSONValue, path: string[] = []): DiffPath[] {
  if (!isJSONValue(before) || !isJSONValue(after) || before === after) return [];

  if (typeof before === 'object' && typeof after === 'object') {
    const diff: DiffPath[] = [];
    for (const key in after) {
      if (after.hasOwnProperty(key)) {
        const beforeValue = (before as { [key: string]: JSONValue })[key];
        const afterValue = after[key];
        const newPath = [...path, key];
        if (beforeValue === undefined) {
          diff.push({ type: 'add', path: newPath, value: afterValue });
        } else {
          diff.push(...computeObjectDiff(beforeValue, afterValue, newPath));
        }
      }
    }
    for (const key in before) {
      if (before.hasOwnProperty(key) && !(key in after)) {
        diff.push({ type: 'remove', path: [...path, key] });
      }
    }
    return diff;
  } else if (before !== after) {
    return [{ type: 'replace', path, value: after }];
  }
  return [];
}

function applyObjectDiff(target: JSONValue, ops: DiffPath[]): JSONValue {
  if (!isJSONValue(target)) return target;

  const result = JSON.parse(JSON.stringify(target));
  ops.forEach(op => {
    const { type, path, value } = op;
    let current = result;
    for (let i = 0; i < path.length - 1; i++) {
      const key = path[i];
      if (typeof current[key] !== 'object' || current[key] === null) {
        current[key] = {};
      }
      current = current[key] as { [key: string]: JSONValue };
    }
    const lastKey = path[path.length - 1];
    if (type === 'add') {
      current[lastKey] = value;
    } else if (type === 'replace') {
      current[lastKey] = value;
    } else if (type === 'remove') {
      delete current[lastKey];
    }
  });
  return result;
}
