// Tricky edge cases:
// - Empty nodes array
// - TargetId not found
// - Circular parent chain
// - Missing intermediate node

// Boundary inputs:
// - Single node without parent
// - Single node with circular reference

// Cleanup requirements:
// - Throw error for circular chains
// - Return partial path if missing intermediate node

export function buildCategoryPath(nodes: readonly { id: string; parentId: string | null; name: string }[], targetId: string): string[] {
    const nodeMap = new Map<string, { id: string; parentId: string | null; name: string }>();
    for (const node of nodes) {
        nodeMap.set(node.id, node);
    }

    if (!nodeMap.has(targetId)) {
        return [];
    }

    const path: string[] = [];
    let currentId: string | null = targetId;
    let seen = new Set<string>();

    while (currentId !== null) {
        if (seen.has(currentId)) {
            throw new Error('Circular parent chain detected');
        }
        seen.add(currentId);
        const currentNode = nodeMap.get(currentId);
        if (!currentNode) {
            break; // Stop at the highest existing node
        }
        path.unshift(currentNode.name);
        currentId = currentNode.parentId;
    }

    return path;
}
