type PathSegment = string | number;
type Path = PathSegment[];

interface AddOp {
  op: 'add';
  path: Path;
  value: unknown;
}

interface ReplaceOp {
  op: 'replace';
  path: Path;
  value: unknown;
}

interface RemoveOp {
  op: 'remove';
  path: Path;
}

type Op = AddOp | ReplaceOp | RemoveOp;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function get(target: Record<string, unknown>, path: Path): unknown {
  return path.reduce((acc, segment) => {
    if (acc && typeof acc === 'object' && segment in acc) {
      return acc[segment];
    }
    return undefined;
  }, target);
}

function set(target: Record<string, unknown>, path: Path, value: unknown): void {
  path.reduceRight((acc, segment, index) => {
    if (index === path.length - 1) {
      acc[segment] = value;
    } else if (acc && typeof acc === 'object' && segment in acc) {
      return acc[segment];
    } else {
      acc[segment] = {};
      return acc[segment];
    }
  }, target);
}

function remove(target: Record<string, unknown>, path: Path): void {
  path.reduceRight((acc, segment, index) => {
    if (index === path.length - 1) {
      delete acc[segment];
    } else if (acc && typeof acc === 'object' && segment in acc) {
      return acc[segment];
    }
    return undefined;
  }, target);
}

function computeObjectDiff(before: unknown, after: unknown): Op[] {
  if (before === after) {
    return [];
  }
  if (isObject(before) && isObject(after)) {
    const ops: Op[] = [];
    for (const key in before) {
      if (!(key in after)) {
        ops.push({ op: 'remove', path: [key], value: undefined });
      }
    }
    for (const key in after) {
      if (key in before) {
        const diff = computeObjectDiff(before[key], after[key]);
        if (diff.length > 0) {
          ops.push({ op: 'replace', path: [key], value: after[key] });
          ops.push(...diff.map(op => ({ ...op, path: [key, ...op.path] })));
        }
      } else {
        ops.push({ op: 'add', path: [key], value: after[key] });
      }
    }
    return ops;
  } else {
    return [{ op: 'replace', path: [], value: after }];
  }
}

function applyObjectDiff(target: unknown, ops: Op[]): unknown {
  if (isObject(target)) {
    ops.forEach(op => {
      if (op.op === 'add') {
        set(target as Record<string, unknown>, op.path, op.value);
      } else if (op.op === 'replace') {
        set(target as Record<string, unknown>, op.path, op.value);
      } else if (op.op === 'remove') {
        remove(target as Record<string, unknown>, op.path);
      }
    });
    return target;
  } else {
    return ops[ops.length - 1]?.value ?? target;
  }
}

export { computeObjectDiff, applyObjectDiff };
