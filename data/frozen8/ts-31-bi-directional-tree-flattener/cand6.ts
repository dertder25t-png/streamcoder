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

  function traverse(node: TreeNode<T>, parentId: string | null = null): void {
    result.push({ id: node.id, parentId, value: node.value });
    node.children.forEach(child => traverse(child, node.id));
  }

  roots.forEach(root => traverse(root));
  return result;
}

function rebuildTree<T>(flat: readonly FlatNode<T>[]): TreeNode<T>[] {
  const nodeMap = new Map<string, TreeNode<T>>();
  const rootNodes: TreeNode<T>[] = [];

  flat.forEach(node => {
    if (nodeMap.has(node.id)) {
      throw new Error(`Duplicate node ID: ${node.id}`);
    }
    const newNode: TreeNode<T> = { id: node.id, value: node.value, children: [] };
    nodeMap.set(node.id, newNode);

    if (node.parentId === null) {
      rootNodes.push(newNode);
    } else {
      const parent = nodeMap.get(node.parentId);
      if (!parent) {
        throw new Error(`Orphan reference to nonexistent parent ID: ${node.parentId}`);
      }
      parent.children.push(newNode);
    }
  });

  return rootNodes;
}

export { flattenTree, rebuildTree, TreeNode, FlatNode };
