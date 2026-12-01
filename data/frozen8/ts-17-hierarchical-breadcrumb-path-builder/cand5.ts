type Node = {
  id: string;
  parentId: string | null;
  name: string;
};

function buildCategoryPath(
  nodes: readonly Node[],
  targetId: string
): string[] {
  const nodeMap = new Map<string, Node>();
  const path: string[] = [];

  // Build a map for quick lookup
  for (const node of nodes) {
    nodeMap.set(node.id, node);
  }

  const visited = new Set<string>();

  const findPath = (currentId: string): boolean => {
    if (visited.has(currentId)) {
      throw new Error('Circular parent chain detected');
    }
    if (!nodeMap.has(currentId)) {
      return false;
    }

    visited.add(currentId);
    const currentNode = nodeMap.get(currentId)!;

    if (currentNode.parentId) {
      if (!findPath(currentNode.parentId)) {
        return false;
      }
    }

    path.push(currentNode.name);
    return true;
  };

  if (!findPath(targetId)) {
    return [];
  }

  return path.reverse();
}

export { buildCategoryPath };
