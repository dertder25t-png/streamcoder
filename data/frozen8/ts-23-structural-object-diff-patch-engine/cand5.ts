interface PathSegment {
  segment: string;
  isEscaped: boolean;
}

function parsePath(path: string | PathSegment[]): PathSegment[] {
  if (Array.isArray(path)) {
    return path;
  }
  return path.split(/(?<!\\)\./g).map(segment => ({
    segment: segment.replace(/\\([.\\])/g, '$1'),
    isEscaped: false,
  }));
}

function applyPath(target: Record<string, any>, path: PathSegment[]): any {
  let current = target;
  for (const { segment } of path) {
    if (!current[segment]) {
      current[segment] = {};
    }
    current = current[segment];
  }
  return current;
}

function computeObjectDiff(before: Record<string, any>, after: Record<string, any>): any {
  const result: Record<string, any> = {};
  for (const key in after) {
    if (key in before) {
      if (typeof before[key] === 'object' && before[key] !== null && typeof after[key] === 'object' && after[key] !== null) {
        const diff = computeObjectDiff(before[key], after[key]);
        if (Object.keys(diff).length > 0) {
          result[key] = diff;
        }
      } else if (before[key] !== after[key]) {
        result[key] = after[key];
      }
    } else {
      result[key] = after[key];
    }
  }
  for (const key in before) {
    if (!(key in after)) {
      result[key] = null;
    }
  }
  return result;
}

function applyObjectDiff(target: Record<string, any>, ops: any): Record<string, any> {
  const result = { ...target };
  for (const key in ops) {
    const path = parsePath(key);
    const value = ops[key];
    if (value === null) {
      applyPath(result, path) = null;
    } else {
      const parent = applyPath(result, path.slice(0, -1));
      parent[path[path.length - 1].segment] = value;
    }
  }
  return result;
}

export { computeObjectDiff, applyObjectDiff };
