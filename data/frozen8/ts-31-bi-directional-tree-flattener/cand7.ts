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
    node.children.forEach(child => traverse(child, node.id));
  }

  roots.forEach(root => traverse(root, null));
  return result;
}

function rebuildTree<T>(flat: readonly FlatNode<T>[]): TreeNode<T>[] {
  if (flat.length === 0) return [];

  const nodeMap = new Map<string, TreeNode<T>>();
  const rootNodes: TreeNode<T>[] = [];

  flat.forEach(node => {
    if (nodeMap.has(node.id)) {
      throw new Error(`Duplicate node ID: ${node.id}`);
    }
    nodeMap.set(node.id, { id: node.id, value: node.value, children: [] });
  });

  flat.forEach(node => {
    const currentNode = nodeMap.get(node.id);
    if (!currentNode) {
      throw new Error(`Orphan node ID: ${node.id}`);
    }
    if (node.parentId === null) {
      rootNodes.push(currentNode);
    } else {
      const parent = nodeMap.get(node.parentId);
      if (!parent) {
        throw new Error(`Invalid parent ID: ${node.parentId}`);
      }
      parent.children.push(currentNode);
    }
  });

  return rootNodes;
}

export { flattenTree, rebuildTree, TreeNode, FlatNode };
