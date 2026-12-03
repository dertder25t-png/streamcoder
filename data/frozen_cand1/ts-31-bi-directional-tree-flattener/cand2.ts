// Comments:
// 1. Handle multiple root nodes in the forest.
// 2. Ensure that child records appear after their parent records in the flat array.
// 3. Detect and reject duplicate node IDs.
// 4. Ensure orphan references to nonexistent parent IDs are rejected.

export type TreeNode<T> = { id: string; value: T; children: TreeNode<T>[] };
export type FlatNode<T> = { id: string; parentId: string | null; value: T };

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
  if (flat.length === 0) return [];

  const nodeMap = new Map<string, TreeNode<T>>();
  const rootNodes: TreeNode<T>[] = [];

  for (const node of flat) {
    if (nodeMap.has(node.id)) {
      throw new Error(`Duplicate node ID: ${node.id}`);
    }
    nodeMap.set(node.id, { id: node.id, value: node.value, children: [] });
  }

  for (const node of flat) {
    const currentNode = nodeMap.get(node.id);
    if (!currentNode) continue;
    if (node.parentId === null) {
      rootNodes.push(currentNode);
    } else {
      const parent = nodeMap.get(node.parentId);
      if (parent) {
        parent.children.push(currentNode);
      } else {
        throw new Error(`Orphan reference to nonexistent parent ID: ${node.parentId}`);
      }
    }
  }

  return rootNodes;
}
