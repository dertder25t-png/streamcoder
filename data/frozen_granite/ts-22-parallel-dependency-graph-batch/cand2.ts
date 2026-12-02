export function planExecutionBatches(tasks: readonly { id: string; dependsOn: readonly string[] }[]): string[][] {
  const taskMap: Map<string, { id: string; dependsOn: Set<string> }> = new Map();
  const ids: Set<string> = new Set();

  // Validate unique IDs and collect dependencies
  for (const t of tasks) {
    if (ids.has(t.id)) {
      throw new Error(`Duplicate task ID: ${t.id}`);
    }
    ids.add(t.id);
    const depsSet = new Set<string>(t.dependsOn);
    // check for self-dependency
    if (depsSet.has(t.id)) {
      throw new Error(`Task ${t.id} depends on itself`);
    }
    taskMap.set(t.id, { id: t.id, dependsOn: depsSet });
  }

  // Verify all dependency IDs exist
  for (const entry of taskMap.values()) {
    for (const dep of entry.dependsOn) {
      if (!taskMap.has(dep)) {
        throw new Error(`Missing dependency ID: ${dep}`);
      }
    }
  }

  // Detect cycles using DFS with states
  const state = new Map<string, 'unvisited' | 'visiting' | 'visited'>();
  const graph = new Map<string, string[]>();

  for (const id of taskMap.keys()) {
    state.set(id, 'unvisited');
    graph.set(id, []);
  }

  for (const entry of taskMap.values()) {
    for (const dep of entry.dependsOn) {
      graph.get(entry.id)!.push(dep);
    }
  }

  function dfs(v: string, path: string[]): { cycle: string[] } | null {
    const curState = state.get(v);
    if (curState === 'visited') return null;
    if (curState === 'visiting') {
      // cycle found
      const startIdx = path.indexOf(v);
      return { cycle: path.slice(startIdx) };
    }
    state.set(v, 'visiting');
    path.push(v);
    for (const child of graph.get(v)!) {
      const result = dfs(child, path);
      if (result) return result;
    }
    state.set(v, 'visited');
    path.pop();
    return null;
  }

  for (const id of taskMap.keys()) {
    if (state.get(id) === 'unvisited') {
      const result = dfs(id, []);
      if (result) {
        throw new Error(`Cyclic dependency involving tasks: ${result.cycle.join(' -> ')}`);
      }
    }
  }

  // Kahn's topological sort to produce waves
  const indegree = new Map<string, number>();
  for (const id of taskMap.keys()) indegree.set(id, 0);
  for (const entry of taskMap.values()) {
    for (const child of graph.get(entry.id)!) {
      indegree.set(child, indegree.get(child)! + 1);
    }
  }

  const zeroQueue: string[] = [];
  for (const id of taskMap.keys()) {
    if (indegree.get(id) === 0) zeroQueue.push(id);
  }

  const batches: string[][] = [];

  while (zeroQueue.length > 0) {
    const wave = zeroQueue.splice(0, zeroQueue.length);
    wave.sort(); // lexicographic sort for determinism
    batches.push(wave);

    for (const id of wave) {
      for (const child of graph.get(id)!) {
        indegree.set(child, indegree.get(child)! - 1);
        if (indegree.get(child) === 0) {
          zeroQueue.push(child);
        }
      }
    }
  }

  return batches;
}
