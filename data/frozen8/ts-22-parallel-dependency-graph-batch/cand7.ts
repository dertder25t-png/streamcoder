import { Set } from 'typescript-collections';

export function planExecutionBatches(tasks: readonly { id: string; dependsOn: readonly string[] }[]): string[][] {
    const taskMap = new Map<string, { id: string; dependsOn: Set<string> }>();
    const waveMap = new Map<string, Set<string>>();
    const result: string[][] = [];

    // Populate taskMap and validate task IDs and dependencies
    for (const task of tasks) {
        if (taskMap.has(task.id)) {
            throw new Error(`Duplicate task ID: ${task.id}`);
        }
        taskMap.set(task.id, { id: task.id, dependsOn: new Set([...task.dependsOn]) });
    }

    // Validate dependencies and find initial tasks
    const initialTasks = new Set<string>();
    for (const [id, { dependsOn }] of taskMap.entries()) {
        for (const dep of dependsOn.toArray()) {
            if (!taskMap.has(dep)) {
                throw new Error(`Missing dependency ID: ${dep}`);
            }
        }
        if (dependsOn.isEmpty()) {
            initialTasks.add(id);
        }
    }

    // Group tasks into waves
    while (!initialTasks.isEmpty()) {
        const wave = new Set<string>();
        const newInitialTasks = new Set<string>();

        for (const id of initialTasks.toArray()) {
            wave.add(id);
            for (const dep of taskMap.get(id)!.dependsOn.toArray()) {
                taskMap.get(dep)!.dependsOn.remove(id);
                if (taskMap.get(dep)!.dependsOn.isEmpty()) {
                    newInitialTasks.add(dep);
                }
            }
        }

        waveMap.set(`wave${result.length + 1}`, wave);
        result.push(wave.toArray().sort());

        initialTasks = newInitialTasks;
    }

    // Check for cyclic dependencies
    for (const [id, { dependsOn }] of taskMap.entries()) {
        if (!dependsOn.isEmpty()) {
            throw new Error(`Cyclic dependency detected involving task: ${id}`);
        }
    }

    return result;
}
