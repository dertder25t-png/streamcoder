type TreeNode<T> = {
  id: string;
  value: T;
  children: TreeNode<T>[];
};

type FlatNode<T> = {
  id: string;
  parentId: string | null;
  value: T;
};

function flattenTree<T>(roots: readonly TreeNode<T>[]): FlatNode<T>[] {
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

function rebuildTree<T>(flat: readonly FlatNode<T>[]): TreeNode<T>[] {
  const map = new Map<string, TreeNode<T>>();
  const roots: TreeNode<T>[] = [];

  for (const node of flat) {
    if (map.has(node.id)) {
      throw new Error(`Duplicate node ID: ${node.id}`);
    }
    map.set(node.id, { id: node.id, value: node.value, children: [] });
  }

  for (const node of flat) {
    const newNode = map.get(node.id);
    if (!newNode) {
      throw new Error(`Orphan reference to nonexistent parent ID: ${node.parentId}`);
    }
    if (node.parentId === null) {
      roots.push(newNode);
    } else {
      const parent = map.get(node.parentId);
      if (!parent) {
        throw new Error(`Orphan reference to nonexistent parent ID: ${node.parentId}`);
      }
      parent.children.push(newNode);
    }
  }

  return roots;
}

export { flattenTree, rebuildTree, TreeNode, FlatNode };
