type Task = { id: string; dependsOn: readonly string[] };

function planExecutionBatches(tasks: readonly Task[]): string[][] {
  const taskMap = new Map<string, Task>();
  const dependencyGraph = new Map<string, Set<string>>();
  const inDegree = new Map<string, number>();
  const result: string[][] = [];

  // Populate the task map, dependency graph, and in-degree map
  tasks.forEach(task => {
    if (taskMap.has(task.id)) {
      throw new Error(`Duplicate task ID: ${task.id}`);
    }
    taskMap.set(task.id, task);
    dependencyGraph.set(task.id, new Set(task.dependsOn));
    inDegree.set(task.id, 0);

    task.dependsOn.forEach(dep => {
      if (!taskMap.has(dep)) {
        throw new Error(`Missing dependency ID: ${dep}`);
      }
      dependencyGraph.get(dep)!.add(task.id);
      inDegree.set(task.id, (inDegree.get(task.id) || 0) + 1);
    });
  });

  // Detect cyclic dependencies
  const stack = [...inDegree.entries()].filter(([_, deg]) => deg === 0).map(([id, _]) => id);
  const visited = new Set<string>();

  while (stack.length > 0) {
    const current = stack.pop()!;
    visited.add(current);

    dependencyGraph.get(current)!.forEach(dep => {
      inDegree.set(dep, inDegree.get(dep)! - 1);
      if (inDegree.get(dep)! === 0 && !visited.has(dep)) {
        stack.push(dep);
      }
    });
  }

  if (visited.size !== taskMap.size) {
    throw new Error('Cyclic dependency detected');
  }

  // Topological sort
  stack.push(...inDegree.entries()).filter(([_, deg]) => deg === 0).map(([id, _]) => id);
  while (stack.length > 0) {
    const current = stack.pop()!;
    result[result.length - 1].push(current);

    dependencyGraph.get(current)!.forEach(dep => {
      inDegree.set(dep, inDegree.get(dep)! - 1);
      if (inDegree.get(dep)! === 0) {
        stack.push(dep);
      }
    });
  }

  return result;
}

export { planExecutionBatches };
