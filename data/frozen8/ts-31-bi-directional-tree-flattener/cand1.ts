import { strict as assert } from 'node:assert';

interface TreeNode<T> {
  id: string;
  value: T;
  children: TreeNode<T>[];
}

interface FlatNode<T> {
  id: string;
  parentId: string | null;
  value: T;
}

function flattenTree<T>(roots: readonly TreeNode<T>[]): FlatNode<T>[] {
  const result: FlatNode<T>[] = [];

  function traverse(node: TreeNode<T>, parentId: string | null) {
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
  const nodeMap = new Map<string, TreeNode<T>>();
  const rootNodes: TreeNode<T>[] = [];

  function createNode(flatNode: FlatNode<T>): TreeNode<T> {
    if (nodeMap.has(flatNode.id)) {
      throw new Error(`Duplicate node ID: ${flatNode.id}`);
    }
    const node: TreeNode<T> = { id: flatNode.id, value: flatNode.value, children: [] };
    nodeMap.set(flatNode.id, node);
    return node;
  }

  for (const flatNode of flat) {
    const node = createNode(flatNode);
    if (flatNode.parentId === null) {
      rootNodes.push(node);
    } else {
      const parent = nodeMap.get(flatNode.parentId);
      if (!parent) {
        throw new Error(`Orphan reference to nonexistent parent ID: ${flatNode.parentId}`);
      }
      parent.children.push(node);
    }
  }

  return rootNodes;
}

// Test cases to verify the correctness of the implementation
function checkFlattenTree() {
  const tree: TreeNode<number> = {
    id: '1',
    value: 1,
    children: [
      {
        id: '2',
        value: 2,
        children: [
          { id: '4', value: 4, children: [] },
          { id: '5', value: 5, children: [] }
        ]
      },
      {
        id: '3',
        value: 3,
        children: [
          { id: '6', value: 6, children: [] },
          { id: '7', value: 7, children: [] }
        ]
      }
    ]
  };

  const flat = flattenTree([tree]);
  assert.deepEqual(flat, [
    { id: '1', parentId: null, value: 1 },
    { id: '2', parentId: '1', value: 2 },
    { id: '4', parentId: '2', value: 4 },
    { id: '5', parentId: '2', value: 5 },
    { id: '3', parentId: '1', value: 3 },
    { id: '6', parentId: '3', value: 6 },
    { id: '7', parentId: '3', value: 7 }
  ]);

  const rebuilt = rebuildTree(flat);
  assert.deepEqual(rebuilt, tree);
}

checkFlattenTree();
