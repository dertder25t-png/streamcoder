function buildCategoryPath(
  nodes: readonly { id: string; parentId: string | null; name: string }[],
  targetId: string
): string[] {
  const nodeMap = new Map<string, { id: string; parentId: string | null; name: string }>();

  // Build a map for quick lookup
  for (const node of nodes) {
    nodeMap.set(node.id, node);
  }

  const path: string[] = [];
  let currentId = targetId;

  // Traverse from target to root
  while (currentId !== null) {
    const currentNode = nodeMap.get(currentId);
    if (!currentNode) {
      // If the current node is not found, return the partial path
      break;
    }
    path.unshift(currentNode.name);
    currentId = currentNode.parentId;
  }

  // Check for circular parent chain
  if (path.includes(targetId)) {
    throw new Error('Circular parent chain detected');
  }

  return path;
}

export { buildCategoryPath };
