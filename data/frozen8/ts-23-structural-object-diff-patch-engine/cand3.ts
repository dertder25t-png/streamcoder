type PathSegment = string | number;
type Path = PathSegment[];

function computeObjectDiff(before: unknown, after: unknown): unknown {
  if (typeof before !== 'object' || before === null || typeof after !== 'object' || after === null) {
    return before === after ? null : after;
  }

  if (Array.isArray(before) && Array.isArray(after)) {
    return before.map((item, index) => computeObjectDiff(item, after[index]));
  }

  const result: { [key: string]: unknown } = {};
  for (const key in before) {
    if (key in after) {
      result[key] = computeObjectDiff(before[key], after[key]);
    } else {
      result[key] = null; // Explicitly set to null
    }
  }

  for (const key in after) {
    if (!(key in before)) {
      result[key] = after[key];
    }
  }

  return Object.keys(result).length > 0 ? result : null;
}

function applyObjectDiff(target: unknown, ops: unknown): unknown {
  if (ops === null) {
    return target;
  }

  if (typeof ops !== 'object' || ops === null) {
    throw new Error('Invalid diff operation');
  }

  if (Array.isArray(ops)) {
    return ops.map((op) => applyObjectDiff(target, op));
  }

  if (typeof ops === 'object') {
    const result: { [key: string]: unknown } = { ...target };
    for (const key in ops) {
      if (ops[key] === null) {
        delete result[key];
      } else if (Array.isArray(ops[key])) {
        result[key] = ops[key].map((op) => applyObjectDiff(result[key], op));
      } else {
        result[key] = ops[key];
      }
    }
    return result;
  }

  throw new Error('Invalid diff operation');
}

export { computeObjectDiff, applyObjectDiff };
