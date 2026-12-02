export function planExecutionBatches(tasks: readonly { id: string; dependsOn: readonly string[] }[]): string[][] {
    const taskMap = new Map<string, { id: string; dependsOn: Set<string> }>();
    const result: string[][] = [];
    const visited = new Set<string>();
    const stack: string[] = [];

    // Initialize task map and check for duplicates and missing dependencies
    for (const task of tasks) {
        if (taskMap.has(task.id)) {
            throw new Error(`Duplicate task ID: ${task.id}`);
        }
        if (!taskMap.has(task.id)) {
            taskMap.set(task.id, { id: task.id, dependsOn: new Set(task.dependsOn) });
        }
        for (const dependency of task.dependsOn) {
            if (!taskMap.has(dependency)) {
                throw new Error(`Missing dependency ID: ${dependency}`);
            }
        }
    }

    // Depth-first search to detect cycles and collect tasks
    function dfs(taskId: string): void {
        if (visited.has(taskId)) {
            if (stack.includes(taskId)) {
                const cycleStartIndex = stack.indexOf(taskId);
                const cycle = stack.slice(cycleStartIndex).concat(taskId);
                throw new Error(`Cyclic dependency detected: ${cycle.join(' -> ')}`);
            }
            return;
        }
        visited.add(taskId);
        stack.push(taskId);
        for (const dependency of taskMap.get(taskId)!.dependsOn) {
            dfs(dependency);
        }
        stack.pop();
    }

    // Perform DFS for all tasks
    for (const task of tasks) {
        dfs(task.id);
    }

    // Sort tasks by their lexicographical order
    const sortedTasks = Array.from(taskMap.keys()).sort();

    // Group tasks into execution batches
    while (sortedTasks.length > 0) {
        const batch: string[] = [];
        for (const task of sortedTasks) {
            const { dependsOn } = taskMap.get(task)!;
            if ([...dependsOn].every(dep => !batch.includes(dep))) {
                batch.push(task);
            }
        }
        result.push(batch);
        sortedTasks = sortedTasks.filter(task => !batch.includes(task));
    }

    return result;
}
