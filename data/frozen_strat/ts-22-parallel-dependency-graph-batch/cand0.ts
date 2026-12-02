export function planExecutionBatches(tasks: readonly { id: string; dependsOn: readonly string[] }[]): string[][] {
    const taskMap = new Map<string, { id: string; dependsOn: Set<string> }>();
    const dependencyGraph = new Map<string, Set<string>>();
    const inDegree = new Map<string, number>();

    // Build task map and dependency graph
    tasks.forEach(task => {
        if (taskMap.has(task.id)) {
            throw new Error(`Duplicate task ID: ${task.id}`);
        }
        taskMap.set(task.id, { id: task.id, dependsOn: new Set(task.dependsOn) });
        task.dependsOn.forEach(dep => {
            if (!taskMap.has(dep)) {
                throw new Error(`Missing dependency ID: ${dep}`);
            }
            if (!dependencyGraph.has(dep)) {
                dependencyGraph.set(dep, new Set());
            }
            dependencyGraph.get(dep)!.add(task.id);
        });
    });

    // Initialize in-degree for all tasks
    taskMap.forEach(task => {
        inDegree.set(task.id, 0);
    });

    // Calculate in-degree for each task
    dependencyGraph.forEach((dependencies, task) => {
        dependencies.forEach(dep => {
            inDegree.set(dep, (inDegree.get(dep) || 0) + 1);
        });
    });

    // Topological sort using Kahn's algorithm
    const queue: string[] = [];
    inDegree.forEach((degree, task) => {
        if (degree === 0) {
            queue.push(task);
        }
    });

    const result: string[][] = [];
    while (queue.length > 0) {
        const wave: string[] = [];
        const levelSize = queue.length;
        for (let i = 0; i < levelSize; i++) {
            const task = queue.shift()!;
            wave.push(task);
            taskMap.get(task)!.dependsOn.forEach(dep => {
                inDegree.set(dep, inDegree.get(dep)! - 1);
                if (inDegree.get(dep) === 0) {
                    queue.push(dep);
                }
            });
        }
        result.push(wave.sort());
    }

    // Check for remaining tasks with non-zero in-degree (cyclic dependency)
    for (const [task, degree] of inDegree) {
        if (degree !== 0) {
            throw new Error(`Cyclic dependency detected involving task: ${task}`);
        }
    }

    return result;
}
