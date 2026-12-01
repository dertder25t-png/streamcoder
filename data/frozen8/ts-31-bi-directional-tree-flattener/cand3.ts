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
  function traverse(node: TreeNode<T>, parentId: string | null) {
    result.push({ id: node.id, parentId, value: node.value });
    node.children.forEach(child => traverse(child, node.id));
  }
  roots.forEach(root => traverse(root, null));
  return result;
}

function rebuildTree<T>(flat: readonly FlatNode<T>[]): TreeNode<T>[] {
  if (flat.length === 0) return [];

  const map = new Map<string, TreeNode<T>>();
  const roots: TreeNode<T>[] = [];

  flat.forEach(node => {
    if (map.has(node.id)) throw new Error('Duplicate node ID');
    map.set(node.id, { id: node.id, value: node.value, children: [] });
  });

  flat.forEach(node => {
    if (node.parentId === null) {
      roots.push(map.get(node.id)!);
    } else {
      const parent = map.get(node.parentId);
      if (!parent) throw new Error('Orphan reference to nonexistent parent ID');
      parent.children.push(map.get(node.id)!);
    }
  });

  return roots;
}

export { flattenTree, rebuildTree, TreeNode, FlatNode };
