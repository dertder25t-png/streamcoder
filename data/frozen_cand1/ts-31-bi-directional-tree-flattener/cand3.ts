// Comments:
// 1. Handling orphan nodes (nodes without a corresponding parent in the flat array)
// 2. Maintaining sibling order when reconstructing the tree
// 3. Dealing with duplicate IDs
// 4. Ensuring the tree is reconstructed without mutating the input arrays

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
    node.children.forEach(child => traverse(child, node.id));
  }

  roots.forEach(root => traverse(root, null));
  return result;
}

export function rebuildTree<T>(flat: readonly FlatNode<T>[]): TreeNode<T>[] {
  if (flat.length === 0) return [];

  const nodeMap = new Map<string, TreeNode<T>>();
  const rootIds = new Set<string>();

  flat.forEach(node => {
    if (nodeMap.has(node.id)) {
      throw new Error(`Duplicate node ID: ${node.id}`);
    }
    if (node.parentId !== null && !nodeMap.has(node.parentId)) {
      throw new Error(`Orphan node ID: ${node.id}`);
    }
    const newNode: TreeNode<T> = { id: node.id, value: node.value, children: [] };
    nodeMap.set(node.id, newNode);
    if (node.parentId === null) {
      rootIds.add(node.id);
    }
  });

  flat.forEach(node => {
    if (node.parentId !== null) {
      const parent = nodeMap.get(node.parentId);
      if (parent) {
        parent.children.push(nodeMap.get(node.id)!);
      }
    }
  });

  return Array.from(rootIds, id => nodeMap.get(id)!);
}
