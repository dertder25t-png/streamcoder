type Node = {
  id: string;
  parentId: string | null;
  name: string;
};

function buildCategoryPath(nodes: readonly Node[], targetId: string): string[] {
  const nodeMap = new Map<string, Node>();
  nodes.forEach(node => nodeMap.set(node.id, node));

  const result: string[] = [];
  let currentNode = nodeMap.get(targetId);

  while (currentNode) {
    result.unshift(currentNode.name);
    if (currentNode.parentId === currentNode.id) {
      throw new Error('Circular parent chain detected');
    }
    currentNode = nodeMap.get(currentNode.parentId);
  }

  return result;
}
