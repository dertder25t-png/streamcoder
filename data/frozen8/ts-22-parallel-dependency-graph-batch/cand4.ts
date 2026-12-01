function planExecutionBatches(tasks: readonly { id: string; dependsOn: readonly string[] }[]): string[][] {
  const taskMap = new Map<string, { id: string; dependsOn: Set<string> }>();
  const dependencyGraph = new Map<string, Set<string>>();
  const result: string[][] = [];

  // Populate taskMap and dependencyGraph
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
      dependencyGraph.get(dep)?.add(task.id);
    });
  });

  // Topological sort
  const visited = new Set<string>();
  const stack: string[] = [];

  function dfs(taskId: string) {
    visited.add(taskId);
    dependencyGraph.get(taskId)?.forEach(dep => {
      if (!visited.has(dep)) {
        dfs(dep);
      }
    });
    stack.push(taskId);
  }

  taskMap.forEach(({ id }) => {
    if (!visited.has(id)) {
      dfs(id);
    }
  });

  // Build execution batches
  while (stack.length > 0) {
    const batch = [];
    while (stack.length > 0) {
      const taskId = stack.pop()!;
      const task = taskMap.get(taskId)!;
      let canRun = true;
      task.dependsOn.forEach(dep => {
        if (!batch.includes(dep)) {
          canRun = false;
        }
      });
      if (canRun) {
        batch.push(taskId);
        task.dependsOn.forEach(dep => {
          dependencyGraph.get(dep)?.delete(taskId);
        });
      } else {
        stack.push(taskId);
        break;
      }
    }
    batch.sort();
    result.push(batch);
  }

  // Check for cyclic dependencies
  if (result.flat().length !== taskMap.size) {
    throw new Error('Cyclic dependency detected');
  }

  return result;
}

export { planExecutionBatches };
