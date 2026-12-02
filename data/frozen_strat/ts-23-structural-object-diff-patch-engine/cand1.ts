import { isEqual, cloneDeep } from 'lodash';

interface PathSegment {
  key: string;
  isSegment: boolean;
}

function parsePath(path: string): PathSegment[] {
  return path.split('.').map(segment => ({
    key: segment,
    isSegment: true,
  }));
}

function applyPath(obj: Record<string, any>, path: PathSegment[], value: any): void {
  let current = obj;
  for (let i = 0; i < path.length - 1; i++) {
    const { key, isSegment } = path[i];
    if (!current[key] || typeof current[key] !== 'object') {
      current[key] = {};
    }
    current = current[key];
  }
  const { key } = path[path.length - 1];
  current[key] = value;
}

function getFromPath(obj: Record<string, any>, path: PathSegment[]): any {
  let current = obj;
  for (const { key } of path) {
    if (!current[key] || typeof current[key] !== 'object') {
      return undefined;
    }
    current = current[key];
  }
  return current;
}

function computeObjectDiff(before: Record<string, any>, after: Record<string, any>): { op: 'add' | 'replace' | 'remove'; path: string; value: any }[] {
  const ops: { op: 'add' | 'replace' | 'remove'; path: string; value: any }[] = [];

  function diff(obj1: Record<string, any>, obj2: Record<string, any>, path: PathSegment[]): void {
    for (const key in obj2) {
      if (obj2.hasOwnProperty(key)) {
        const newPath = [...path, { key, isSegment: true }];
        if (!obj1.hasOwnProperty(key) || !isEqual(obj1[key], obj2[key])) {
          if (obj1[key] === undefined) {
            ops.push({ op: 'add', path: parsePath(path.map(p => p.key).join('.')), value: obj2[key] });
          } else {
            ops.push({ op: 'replace', path: parsePath(path.map(p => p.key).join('.')), value: obj2[key] });
          }
        }
        if (typeof obj2[key] === 'object' && obj2[key] !== null) {
          diff(obj1[key], obj2[key], newPath);
        }
      }
    }
    for (const key in obj1) {
      if (obj1.hasOwnProperty(key) && !obj2.hasOwnProperty(key)) {
        const newPath = [...path, { key, isSegment: true }];
        ops.push({ op: 'remove', path: parsePath(path.map(p => p.key).join('.')), value: undefined });
      }
    }
  }

  diff(before, after, []);
  return ops;
}

function applyObjectDiff(target: Record<string, any>, ops: { op: 'add' | 'replace' | 'remove'; path: string; value: any }[]): void {
  ops.forEach(op => {
    const path = parsePath(op.path);
    const parent = getFromPath(target, path.slice(0, -1));
    if (parent) {
      if (op.op === 'add' || op.op === 'replace') {
        applyPath(target, path, op.value);
      } else if (op.op === 'remove') {
        delete parent[path[path.length - 1].key];
      }
    }
  });
}

export { computeObjectDiff, applyObjectDiff };
