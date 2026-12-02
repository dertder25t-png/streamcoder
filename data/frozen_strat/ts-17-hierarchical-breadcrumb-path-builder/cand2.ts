export function buildCategoryPath(
  nodes: readonly { id: string; parentId: string | null; name: string }[],
  targetId: string
): string[] {
  const nodeMap = new Map<string, { id: string; parentId: string | null; name: string }>();

  // Populate the map for O(1) lookups
  for (const node of nodes) {
    nodeMap.set(node.id, node);
  }

  const visited = new Set<string>();
  const path: string[] = [];

  function traverse(currentId: string): boolean {
    if (visited.has(currentId)) {
      throw new Error('Circular parent chain detected');
    }
    if (!nodeMap.has(currentId)) {
      return false;
    }

    const currentNode = nodeMap.get(currentId)!;
    path.unshift(currentNode.name);
    visited.add(currentId);

    if (currentNode.parentId === null) {
      return true;
    }

    return traverse(currentNode.parentId);
  }

  if (!traverse(targetId)) {
    return [];
  }

  return path;
}
