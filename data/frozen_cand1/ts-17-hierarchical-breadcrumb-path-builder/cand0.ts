// Tricky edge cases:
// - Circular parent chains (e.g., A → B → A)
// - Missing intermediate nodes (e.g., A → B → C, but C is missing)
// - Target node does not exist
// - Empty input array

// Boundary inputs:
// - Empty array
// - Array with a single node
// - Array with nodes forming a linear chain
// - Array with nodes forming a tree structure

// Cleanup requirements:
// - Throw an Error for circular parent chains
// - Return a partial path if an intermediate node is missing
// - Return an empty array if the target node does not exist

export function buildCategoryPath(
  nodes: readonly { id: string; parentId: string | null; name: string }[],
  targetId: string
): string[] {
  const nodeMap = new Map<string, { id: string; parentId: string | null; name: string }>();
  for (const node of nodes) {
    nodeMap.set(node.id, node);
  }

  const path: string[] = [];
  let currentNode = nodeMap.get(targetId);

  while (currentNode) {
    path.unshift(currentNode.name);
    if (currentNode.parentId === currentNode.id) {
      throw new Error('Circular parent chain detected');
    }
    currentNode = nodeMap.get(currentNode.parentId);
  }

  return path;
}
