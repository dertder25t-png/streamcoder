export function buildCategoryPath(
  nodes: readonly { id: string; parentId: string | null; name: string }[],
  targetId: string
): string[] {
  if (!nodes.length || !targetId) return [];

  const nodeMap = new Map(nodes.map(node => [node.id, node]));
  const path: string[] = [];

  let currentId = targetId;
  let seenIds = new Set<string>();

  while (currentId) {
    if (seenIds.has(currentId)) {
      throw new Error('Circular parent chain detected');
    }
    seenIds.add(currentId);

    const currentNode = nodeMap.get(currentId);
    if (!currentNode) break;
    path.unshift(currentNode.name);
    currentId = currentNode.parentId;
  }

  return path;
}
