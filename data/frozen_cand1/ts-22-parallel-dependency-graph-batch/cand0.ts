// This function groups tasks into the minimum number of sequential execution waves.
// Each wave can run in parallel, and tasks appear in a wave strictly after all of their dependencies.
// Task IDs are sorted lexicographically within each wave for determinism.
// Missing dependency IDs or duplicate task IDs throw a descriptive Error.
// Cyclic dependencies throw an Error whose message identifies at least one task participating in the cycle.

export function planExecutionBatches(tasks: readonly { id: string; dependsOn: readonly string[] }[]): string[][] {
    const taskMap = new Map<string, { id: string; dependsOn: Set<string> }>();
    const waveMap = new Map<string, Set<string>>();
    const waveOrder: string[] = [];

    // Populate taskMap and check for duplicate task IDs and missing dependency IDs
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

    // Initialize waveMap and waveOrder
    for (const task of tasks) {
        if (task.dependsOn.size === 0) {
            waveMap.set('0', new Set([task.id]));
            waveOrder.push('0');
        }
    }

    // Resolve dependencies and group tasks into waves
    let waveIndex = 1;
    while (waveMap.size > 0) {
        const currentWave = waveMap.get(waveOrder[waveIndex - 1])!;
        const nextWave = new Set<string>();

        for (const task of currentWave) {
            for (const dep of taskMap.get(task)!.dependsOn) {
                taskMap.get(dep)!.dependsOn.delete(task);
                if (taskMap.get(dep)!.dependsOn.size === 0) {
                    nextWave.add(dep);
                }
            }
        }

        if (nextWave.size === 0) {
            throw new Error(`Cyclic dependency detected involving task(s): ${[...currentWave].join(', ')}`);
        }

        waveMap.set(waveIndex.toString(), nextWave);
        waveOrder.push(waveIndex.toString());
        waveIndex++;
    }

    // Sort tasks lexicographically within each wave
    const result: string[][] = waveOrder.map(wave => {
        const tasks = Array.from(waveMap.get(wave)!);
        tasks.sort();
        return tasks;
    });

    return result;
}
