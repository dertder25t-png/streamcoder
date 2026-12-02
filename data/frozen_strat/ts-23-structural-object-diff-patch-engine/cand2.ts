type PathSegment = string | number;
type Path = PathSegment[];

interface Diff {
  op: 'add' | 'replace' | 'remove';
  path: Path;
  value?: any;
}

function computeObjectDiff(before: any, after: any, path: Path = []): Diff[] {
  const diffs: Diff[] = [];

  if (typeof before === 'object' && before !== null && typeof after === 'object' && after !== null) {
    for (const key in after) {
      if (Object.prototype.hasOwnProperty.call(after, key)) {
        const beforeValue = before[key];
        const afterValue = after[key];
        const currentPath = path.concat(key);

        if (beforeValue !== afterValue) {
          if (typeof beforeValue === 'undefined') {
            diffs.push({ op: 'add', path: currentPath, value: afterValue });
          } else if (typeof afterValue === 'undefined') {
            diffs.push({ op: 'remove', path: currentPath });
          } else {
            diffs.push({ op: 'replace', path: currentPath, value: afterValue });
          }
        } else if (typeof beforeValue === 'object' && beforeValue !== null) {
          diffs.push(...computeObjectDiff(beforeValue, afterValue, currentPath));
        }
      }
    }

    for (const key in before) {
      if (Object.prototype.hasOwnProperty.call(before, key) && !(key in after)) {
        diffs.push({ op: 'remove', path: path.concat(key) });
      }
    }
  } else if (before !== after) {
    diffs.push({ op: 'replace', path, value: after });
  }

  return diffs;
}

function applyObjectDiff(target: any, ops: Diff[]): void {
  ops.forEach(op => {
    const { op: operation, path, value } = op;

    let current = target;
    let parent: any = null;
    let key: PathSegment = null;

    for (let i = 0; i < path.length; i++) {
      parent = current;
      key = path[i];
      if (i === path.length - 1) {
        if (operation === 'add') {
          parent[key] = value;
        } else if (operation === 'replace') {
          parent[key] = value;
        } else if (operation === 'remove') {
          delete parent[key];
        }
      } else {
        if (typeof parent[key] !== 'object' || parent[key] === null) {
          parent[key] = {};
        }
        current = parent[key];
      }
    }
  });
}

export { computeObjectDiff, applyObjectDiff };
