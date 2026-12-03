// Tricky edge cases:
// - Missing dependency IDs: Throw an error indicating which task is missing a dependency.
// - Duplicate task IDs: Throw an error indicating which task ID is duplicated.
// - Cyclic dependencies: Throw an error indicating which task is part of the cycle.

import { Set, Map } from "node:util";

export function planExecutionBatches(tasks: readonly { id: string; dependsOn: readonly string[] }[]): string[][] {
    const taskMap = new Map<string, { id: string; dependsOn: Set<string> }>();
    const dependencyCount = new Map<string, number>();
    const result: string[][] = [];

    // Populate taskMap and dependencyCount
    for (const task of tasks) {
        if (taskMap.has(task.id)) {
            throw new Error(`Duplicate task ID: ${task.id}`);
        }
        taskMap.set(task.id, { id: task.id, dependsOn: new Set(task.dependsOn) });
        for (const dep of task.dependsOn) {
            if (!taskMap.has(dep)) {
                throw new Error(`Missing dependency ID: ${dep}`);
            }
            if (dep === task.id) {
                throw new Error(`Cyclic dependency detected involving task: ${task.id}`);
            }
            dependencyCount.set(dep, (dependencyCount.get(dep) ?? 0) + 1);
        }
    }

    // Initialize the queue with tasks that have no dependencies
    const queue = Array.from(taskMap.entries()).filter(([_, task]) => task.dependsOn.size === 0).map(([id]) => id);

    while (queue.length > 0) {
        const batch = queue.sort(); // Sort lexicographically for determinism
        result.push(batch);

        for (const task of batch) {
            for (const [id, { dependsOn }] of taskMap) {
                if (dependsOn.has(task)) {
                    dependsOn.delete(task);
                    if (dependsOn.size === 0) {
                        queue.push(id);
                    }
                }
            }
        }

        // Remove tasks that have no dependencies left from the queue
        queue = queue.filter(task => taskMap.get(task)!.dependsOn.size > 0);
    }

    // Check if all tasks have been processed
    if (taskMap.size > 0) {
        throw new Error(`Cyclic dependency detected involving task: ${Array.from(taskMap.keys())[0]}`);
    }

    return result;
}
