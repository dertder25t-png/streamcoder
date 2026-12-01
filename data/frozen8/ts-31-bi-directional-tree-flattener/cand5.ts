import { strict as assert } from 'assert';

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
  const flat: FlatNode<T>[] = [];

  function traverse(node: TreeNode<T>, parentId: string | null = null): void {
    flat.push({ id: node.id, parentId, value: node.value });
    for (const child of node.children) {
      traverse(child, node.id);
    }
  }

  for (const root of roots) {
    traverse(root);
  }

  return flat;
}

function rebuildTree<T>(flat: readonly FlatNode<T>[]): TreeNode<T>[] {
  const map = new Map<string, TreeNode<T>>();
  const roots: TreeNode<T>[] = [];

  flat.forEach(node => {
    map.set(node.id, { id: node.id, value: node.value, children: [] });
  });

  flat.forEach(node => {
    const { id, value, parentId } = node;
    const newNode = map.get(id);
    if (!newNode) {
      throw new Error(`Duplicate node ID or orphan reference found: ${id}`);
    }
    if (parentId === null) {
      roots.push(newNode);
    } else {
      const parent = map.get(parentId);
      if (!parent) {
        throw new Error(`Duplicate node ID or orphan reference found: ${parentId}`);
      }
      parent.children.push(newNode);
    }
  });

  return roots;
}

// Check function to verify the correctness of the solution
function check() {
  const forest: TreeNode<number>[] = [
    { id: '1', value: 1, children: [
      { id: '2', value: 2, children: [
        { id: '4', value: 4, children: [] },
        { id: '5', value: 5, children: [] }
      ]},
      { id: '3', value: 3, children: [] }
    ]}
  ];

  const flat = flattenTree(forest);
  const rebuilt = rebuildTree(flat);

  assert.deepEqual(flat, [
    { id: '1', parentId: null, value: 1 },
    { id: '2', parentId: '1', value: 2 },
    { id: '3', parentId: '1', value: 3 },
    { id: '4', parentId: '2', value: 4 },
    { id: '5', parentId: '2', value: 5 }
  ]);

  assert.deepEqual(rebuilt, forest);
  console.log('All tests passed!');
}

check();
