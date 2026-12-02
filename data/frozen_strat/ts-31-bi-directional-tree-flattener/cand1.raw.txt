// This module defines functions to convert between a nested tree structure and a flat array of nodes,
// preserving sibling order and handling various edge cases like duplicate IDs and orphan nodes.

// TreeNode represents a node in a nested tree structure.
type TreeNode<T> = {
    id: string;
    value: T;
    children: TreeNode<T>[];
};

// FlatNode represents a node in a flat array, referenced by its parent node.
type FlatNode<T> = {
    id: string;
    parentId: string | null;
    value: T;
};

// flattenTree converts a nested tree structure into a flat array of nodes in depth-first pre-order.
export function flattenTree<T>(roots: readonly TreeNode<T>[]): FlatNode<T>[] {
    const result: FlatNode<T>[] = [];

    function dfs(node: TreeNode<T>, parentId: string | null): void {
        result.push({ id: node.id, parentId, value: node.value });
        node.children.forEach(child => dfs(child, node.id));
    }

    roots.forEach(root => dfs(root, null));
    return result;
}

// rebuildTree converts a flat array of nodes back into a nested tree structure.
export function rebuildTree<T>(flat: readonly FlatNode<T>[]): TreeNode<T>[] {
    const nodeMap: Map<string, TreeNode<T>> = new Map();
    const rootNodes: TreeNode<T>[] = [];

    // Create a map of all nodes for quick lookup.
    flat.forEach(node => {
        if (nodeMap.has(node.id)) {
            throw new Error(`Duplicate node ID: ${node.id}`);
        }
        nodeMap.set(node.id, { id: node.id, value: node.value, children: [] });
    });

    // Populate children and find root nodes.
    flat.forEach(node => {
        const newNode = nodeMap.get(node.id)!;
        if (node.parentId !== null) {
            const parent = nodeMap.get(node.parentId);
            if (!parent) {
                throw new Error(`Orphan node ID: ${node.id}, parent ID: ${node.parentId}`);
            }
            parent.children.push(newNode);
        } else {
            rootNodes.push(newNode);
        }
    });

    return rootNodes;
}
```