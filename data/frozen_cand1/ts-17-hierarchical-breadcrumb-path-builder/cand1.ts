import { strict as assert } from 'node:assert';

type Node = {
  id: string;
  parentId: string | null;
  name: string;
};

export function buildCategoryPath(nodes: readonly Node[], targetId: string): string[] {
  const nodeMap = new Map<string, Node>();
  nodes.forEach(node => nodeMap.set(node.id, node));

  const path: string[] = [];
  let currentNode: Node | undefined = nodeMap.get(targetId);

  while (currentNode) {
    path.unshift(currentNode.name);
    if (currentNode.parentId === currentNode.id) {
      throw new Error('Circular parent chain detected');
    }
    currentNode = currentNode.parentId ? nodeMap.get(currentNode.parentId) : undefined;
  }

  return path;
}

// Edge cases and boundary inputs to consider:
// - Empty nodes array should return []
// - TargetId not found should return []
// - Circular parent chain should throw an Error
// - Missing intermediate node should return partial path
// - TargetId is root node should return [rootNodeName]

// Test cases
assert.deepEqual(buildCategoryPath([], '1'), []);
assert.deepEqual(buildCategoryPath([{ id: '1', parentId: null, name: 'Root' }], '1'), ['Root']);
assert.deepEqual(buildCategoryPath([{ id: '1', parentId: '2', name: 'Child' }, { id: '2', parentId: null, name: 'Root' }], '1'), ['Root', 'Child']);
assert.throws(() => buildCategoryPath([{ id: '1', parentId: '2', name: 'Child' }, { id: '2', parentId: '1', name: 'Root' }], '1'));
assert.deepEqual(buildCategoryPath([{ id: '1', parentId: '2', name: 'Child' }, { id: '2', parentId: null, name: 'Root' }], '2'), ['Root']);
assert.deepEqual(buildCategoryPath([{ id: '1', parentId: '2', name: 'Child' }, { id: '2', parentId: '3', name: 'Grandparent' }, { id: '3', parentId: null, name: 'Root' }], '1'), ['Root', 'Grandparent', 'Child']);
