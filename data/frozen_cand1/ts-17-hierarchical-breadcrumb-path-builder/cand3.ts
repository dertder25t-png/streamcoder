// Tricky edge cases:
// - Circular parent chains (A → B → A)
// - Missing intermediate nodes (A → B → C → D, where B and C are missing)
// - Target node not found

// Boundary inputs:
// - Empty nodes array
// - Nodes array with only the target node
// - Nodes array with only ancestor nodes

// Cleanup requirements:
// - Throw an Error for circular parent chains
// - Return a partial path if an intermediate node is missing

export function buildCategoryPath(nodes: readonly { id: string; parentId: string | null; name: string }[], targetId: string): string[] {
    const nodeMap = new Map<string, { id: string; parentId: string | null; name: string }>();
    nodes.forEach(node => {
        nodeMap.set(node.id, node);
    });

    const path: string[] = [];
    let currentNode = nodeMap.get(targetId);

    while (currentNode) {
        path.unshift(currentNode.name);
        if (currentNode.parentId === null) {
            break;
        }
        const parentNode = nodeMap.get(currentNode.parentId);
        if (!parentNode) {
            // Intermediate node is missing, return partial path
            break;
        }
        if (parentNode.id === currentNode.id) {
            // Circular parent chain detected
            throw new Error('Circular parent chain detected');
        }
        currentNode = parentNode;
    }

    return path;
}
