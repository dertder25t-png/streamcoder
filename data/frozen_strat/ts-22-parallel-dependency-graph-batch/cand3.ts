function planExecutionBatches(tasks: readonly { id: string; dependsOn: readonly string[] }[]): string[][] {
  const taskMap = new Map<string, { id: string; dependsOn: readonly string[] }>();
  const dependencyMap = new Map<string, Set<string>>();
  const waveMap = new Map<string, Set<string>>();

  // Validate and build dependency maps
  for (const task of tasks) {
    if (taskMap.has(task.id)) {
      throw new Error(`Duplicate task ID: ${task.id}`);
    }
    taskMap.set(task.id, task);
    for (const dep of task.dependsOn) {
      if (!taskMap.has(dep)) {
        throw new Error(`Missing dependency ID: ${dep}`);
      }
      dependencyMap.set(dep, (dependencyMap.get(dep) || new Set()).add(task.id));
    }
  }

  // Detect cycles
  const visited = new Set<string>();
  const path = new Set<string>();

  function hasCycle(taskId: string): boolean {
    if (path.has(taskId)) {
      return true;
    }
    if (visited.has(taskId)) {
      return false;
    }
    path.add(taskId);
    for (const dep of dependencyMap.get(taskId) || []) {
      if (hasCycle(dep)) {
        return true;
      }
    }
    path.delete(taskId);
    visited.add(taskId);
    return false;
  }

  if (tasks.some(task => hasCycle(task.id))) {
    throw new Error(`Cyclic dependency detected involving task: ${path.values().next().value}`);
  }

  // Topological sort and wave assignment
  const sortedTasks: string[] = [];
  const inDegree = new Map<string, number>([...taskMap.keys()].map(id => [id, 0]));

  for (const task of tasks) {
    for (const dep of task.dependsOn) {
      inDegree.set(dep, inDegree.get(dep)! + 1);
    }
  }

  const queue = [...taskMap.keys()].filter(id => inDegree.get(id)! === 0);

  while (queue.length > 0) {
    const current = queue.shift()!;
    sortedTasks.push(current);
    for (const dep of dependencyMap.get(current) || []) {
      inDegree.set(dep, inDegree.get(dep)! - 1);
      if (inDegree.get(dep)! === 0) {
        queue.push(dep);
      }
    }
  }

  // Assign tasks to waves
  for (const task of sortedTasks) {
    let wave = Array.from(waveMap.keys()).find(waveId => dependencyMap.get(waveId)!.has(task));
    if (!wave) {
      wave = 'wave_' + (waveMap.size + 1);
      waveMap.set(wave, new Set());
    }
    waveMap.get(wave)!.add(task);
  }

  // Convert wave sets to arrays
  return Array.from(waveMap.values()).map(wave => Array.from(wave).sort());
}

export { planExecutionBatches };
