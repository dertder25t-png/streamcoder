import { Set } from 'node:util';

function planExecutionBatches(tasks: readonly { id: string; dependsOn: readonly string[] }[]): string[][] {
  const taskMap = new Map<string, { id: string; dependsOn: Set<string> }>();
  const dependencyGraph = new Map<string, Set<string>>();
  const inDegree = new Map<string, number>();
  const result: string[][] = [];

  // Validate and prepare the task map and dependency graph
  for (const task of tasks) {
    if (taskMap.has(task.id)) {
      throw new Error(`Duplicate task ID: ${task.id}`);
    }
    taskMap.set(task.id, { id: task.id, dependsOn: new Set(task.dependsOn) });
  }

  for (const task of tasks) {
    for (const dep of task.dependsOn) {
      if (!taskMap.has(dep)) {
        throw new Error(`Missing dependency ID: ${dep}`);
      }
      dependencyGraph.set(dep, (dependencyGraph.get(dep) || new Set()).add(task.id));
      inDegree.set(dep, (inDegree.get(dep) || 0) + 1);
    }
  }

  // Initialize the queue with tasks that have no dependencies
  const queue = [...taskMap.keys()].filter(task => !inDegree.has(task));

  while (queue.length > 0) {
    const wave = queue.sort().map(task => task);
    result.push(wave);

    for (const task of wave) {
      for (const dependent of dependencyGraph.get(task) || []) {
        inDegree.set(dependent, inDegree.get(dependent)! - 1);
        if (inDegree.get(dependent) === 0) {
          queue.push(dependent);
        }
      }
    }
  }

  // Check for cyclic dependencies
  for (const [task, _] of inDegree) {
    if (inDegree.get(task) !== 0) {
      throw new Error(`Cyclic dependency detected involving task: ${task}`);
    }
  }

  return result;
}

export { planExecutionBatches };
