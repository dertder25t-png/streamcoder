export function buildCategoryPath(
  nodes: readonly { id: string; parentId: string | null; name: string }[],
  targetId: string
): string[] {
  const nodeMap = new Map<string, { id: string; parentId: string | null; name: string }>(
    nodes.map((node) => [node.id, node])
  );

  if (!nodeMap.has(targetId)) {
    return [];
  }

  const path: string[] = [];
  let currentId: string | null = targetId;

  while (currentId !== null) {
    const currentNode = nodeMap.get(currentId);
    if (!currentNode) {
      break; // Stop if an intermediate parentId points to a missing node
    }
    path.unshift(currentNode.name); // Add the current node's name to the beginning of the path
    if (currentNode.parentId === currentId) {
      throw new Error('Circular parent chain detected'); // Detect and throw error for circular parent chains
    }
    currentId = currentNode.parentId;
  }

  return path;
}
