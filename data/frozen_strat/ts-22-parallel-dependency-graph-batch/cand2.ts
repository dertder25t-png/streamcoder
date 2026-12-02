export function planExecutionBatches(tasks: readonly { id: string; dependsOn: readonly string[] }[]): string[][] {
    const taskMap = new Map<string, { id: string; dependsOn: readonly string[] }>();
    const inDegree = new Map<string, number>();
    const adjList = new Map<string, string[]>();

    // Populate the task map, in-degree, and adjacency list
    tasks.forEach(task => {
        if (taskMap.has(task.id)) {
            throw new Error(`Duplicate task ID: ${task.id}`);
        }
        taskMap.set(task.id, task);
        inDegree.set(task.id, 0);
        adjList.set(task.id, []);
    });

    // Build the in-degree and adjacency list
    tasks.forEach(task => {
        task.dependsOn.forEach(dependency => {
            if (!taskMap.has(dependency)) {
                throw new Error(`Missing dependency ID: ${dependency}`);
            }
            if (task.dependsOn.includes(task.id)) {
                throw new Error(`Cyclic dependency detected involving task: ${task.id}`);
            }
            inDegree.set(dependency, (inDegree.get(dependency) as number) + 1);
            adjList.get(dependency)!.push(task.id);
        });
    });

    // Topological sort to find the execution waves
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
            adjList.get(task)!.forEach(neighbor => {
                inDegree.set(neighbor, (inDegree.get(neighbor) as number) - 1);
                if (inDegree.get(neighbor) === 0) {
                    queue.push(neighbor);
                }
            });
        }
        if (wave.length > 0) {
            result.push(wave.sort());
        }
    }

    // Check if all tasks were processed
    if (result.flat().length !== tasks.length) {
        throw new Error('Failed to process all tasks');
    }

    return result;
}
