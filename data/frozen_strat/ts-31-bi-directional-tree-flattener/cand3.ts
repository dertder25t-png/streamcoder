export type TreeNode<T> = {
  id: string;
  value: T;
  children: TreeNode<T>[];
};

export type FlatNode<T> = {
  id: string;
  parentId: string | null;
  value: T;
};

export function flattenTree<T>(roots: readonly TreeNode<T>[]): FlatNode<T>[] {
  const result: FlatNode<T>[] = [];

  function traverse(node: TreeNode<T>, parentId: string | null): void {
    result.push({ id: node.id, parentId, value: node.value });
    for (const child of node.children) {
      traverse(child, node.id);
    }
  }

  for (const root of roots) {
    traverse(root, null);
  }

  return result;
}

export function rebuildTree<T>(flat: readonly FlatNode<T>[]): TreeNode<T>[] {
  const map = new Map<string, TreeNode<T>>();
  const roots: TreeNode<T>[] = [];

  function findOrAddNode(id: string): TreeNode<T> {
    if (map.has(id)) {
      return map.get(id)!;
    }
    const node: TreeNode<T> = { id, value: (null as unknown) as T, children: [] };
    map.set(id, node);
    return node;
  }

  for (const node of flat) {
    if (map.has(node.id)) {
      throw new Error(`Duplicate node ID: ${node.id}`);
    }
    const newNode = findOrAddNode(node.id);
    newNode.value = node.value;
    if (node.parentId === null) {
      roots.push(newNode);
    } else {
      const parentNode = findOrAddNode(node.parentId);
      if (!parentNode.children.some(child => child.id === node.id)) {
        parentNode.children.push(newNode);
      }
    }
  }

  return roots;
}
