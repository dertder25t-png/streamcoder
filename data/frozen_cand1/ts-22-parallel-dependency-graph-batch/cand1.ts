export function planExecutionBatches(tasks: readonly { id: string; dependsOn: readonly string[] }[]): string[][] {
    const taskMap = new Map<string, { id: string; dependsOn: Set<string> }>();
    const waveMap = new Map<string, Set<string>>();
    const waveSet = new Set<string>();

    // Populate taskMap and detect missing or duplicate task IDs
    tasks.forEach(task => {
        if (taskMap.has(task.id)) {
            throw new Error(`Duplicate task ID: ${task.id}`);
        }
        taskMap.set(task.id, { id: task.id, dependsOn: new Set(task.dependsOn) });
        task.dependsOn.forEach(dep => {
            if (!taskMap.has(dep)) {
                throw new Error(`Missing dependency ID: ${dep}`);
            }
        });
    });

    // Initialize waveMap and waveSet
    taskMap.forEach(task => {
        waveMap.set(task.id, new Set());
        waveSet.add(task.id);
    });

    // Resolve dependencies and group tasks into waves
    while (waveSet.size > 0) {
        const newWave: Set<string> = new Set();
        waveMap.forEach((dependsOn, taskID) => {
            if (dependsOn.size === 0) {
                newWave.add(taskID);
                waveMap.delete(taskID);
                waveSet.delete(taskID);
                taskMap.get(taskID)!.dependsOn.forEach(dep => {
                    dependsOn.delete(dep);
                });
            }
        });
        if (newWave.size === 0) {
            throw new Error(`Cyclic dependency detected`);
        }
        waveMap.forEach(dependsOn => {
            newWave.forEach(taskID => {
                dependsOn.delete(taskID);
            });
        });
        const waveArray = Array.from(newWave).sort();
        if (waveArray.length > 0) {
            waveMap.set(waveArray[0], new Set());
        }
        waveArray.forEach(taskID => {
            waveMap.get(waveArray[0])!.add(taskID);
        });
    }

    // Convert waveMap to array of arrays
    const result: string[][] = [];
    waveMap.forEach((tasks, _) => {
        result.push(Array.from(tasks).sort());
    });

    return result;
}
