function buildCategoryPath(
  nodes: readonly { id: string; parentId: string | null; name: string }[],
  targetId: string
): string[] {
  const nodeMap = new Map<string, { id: string; parentId: string | null; name: string }>();
  nodes.forEach(node => nodeMap.set(node.id, node));

  const path: string[] = [];
  let currentNode = nodeMap.get(targetId);

  const visited = new Set<string>();

  while (currentNode) {
    if (visited.has(currentNode.id)) {
      throw new Error('Circular parent chain detected');
    }
    visited.add(currentNode.id);

    path.unshift(currentNode.name);
    if (currentNode.parentId === null) {
      break;
    }
    currentNode = nodeMap.get(currentNode.parentId);
  }

  return path;
}

export { buildCategoryPath };
