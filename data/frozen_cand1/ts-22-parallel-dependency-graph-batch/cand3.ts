// Tricky edge cases:
// - Empty input should return an empty array of waves.
// - Single task with no dependencies should be in its own wave.
// - Multiple tasks with no dependencies should be in separate waves.
// - Cyclic dependencies should throw an error with the cycle's task IDs.

export function planExecutionBatches(tasks: readonly { id: string; dependsOn: readonly string[] }[]): string[][] {
    const taskMap = new Map<string, { id: string; dependsOn: Set<string> }>();
    const waveMap = new Map<string, Set<string>>();
    const unassignedTasks = new Set<string>(tasks.map(task => task.id));

    // Build task map and dependency sets
    for (const task of tasks) {
        if (taskMap.has(task.id)) {
            throw new Error(`Duplicate task ID: ${task.id}`);
        }
        taskMap.set(task.id, { id: task.id, dependsOn: new Set(task.dependsOn) });
        for (const dep of task.dependsOn) {
            if (!taskMap.has(dep)) {
                throw new Error(`Missing dependency ID: ${dep}`);
            }
        }
    }

    // Assign tasks to waves
    while (unassignedTasks.size > 0) {
        const wave = new Set<string>();
        for (const task of unassignedTasks) {
            const t = taskMap.get(task)!;
            if (t.dependsOn.size === 0) {
                wave.add(task);
                unassignedTasks.delete(task);
                for (const dependent of taskMap.values()) {
                    dependent.dependsOn.delete(task);
                }
            }
        }
        if (wave.size === 0) {
            throw new Error(`Cyclic dependency detected involving tasks: ${Array.from(unassignedTasks)}`);
        }
        waveMap.set(waveMap.size.toString(), wave);
    }

    // Sort tasks lexicographically within each wave
    return Array.from(waveMap.values()).map(wave => Array.from(wave).sort());
}
