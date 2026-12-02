export function planExecutionBatches(tasks: readonly { id: string; dependsOn: readonly string[] }[]): string[][] {
  const taskIdMap: Map<string, { dependsOn: string[]; index?: number }> = new Map();
  const allIds: Set<string> = new Set();
  const seenIds: Set<string> = new Set();

  for (const t of tasks) {
    const id = t.id;
    if (!t.dependsOn.every(dep => allIds.has(dep))) {
      const missing = t.dependsOn.filter(dep => !allIds.has(dep));
      throw new Error(`Task "${id}" references missing dependency(ies): ${missing.join(', ')}`);
    }
    if (allIds.has(id)) {
      throw new Error(`Duplicate task ID: "${id}"`);
    }
    allIds.add(id);
    taskIdMap.set(id, { dependsOn: t.dependsOn, index: undefined });
  }

  const graph: Map<string, string[]> = new Map();
  for (const t of tasks) {
    const id = t.id;
    graph.set(id, t.dependsOn);
  }

  // Kahn's cycle detection and level assignment
  const indegree: Map<string, number> = new Map();
  for (const id of allIds) {
    indegree.set(id, 0);
  }
  for (const id of allIds) {
    const deps = graph.get(id)!;
    for (const dep of deps) {
      indegree.set(id, indegree.get(id)! + 1);
    }
  }

  const queue: string[] = [];
  for (const id of allIds) {
    if (indegree.get(id) === 0) queue.push(id);
  }

  const levels: Map<string, number> = new Map();
  let maxLevel = 0;

  while (queue.length > 0) {
    const cur = queue.shift()!;
    const lvl = levels.get(cur);
    if (lvl === undefined) levels.set(cur, 0);
    const curLevel = levels.get(cur)!;
    maxLevel = Math.max(maxLevel, curLevel);

    const deps = graph.get(cur)!;
    for (const dep of deps) {
      const indep = indegree.get(dep)!;
      indegree.set(dep, indep - 1);
      if (indegree.get(dep) === 0) {
        levels.set(dep, curLevel + 1);
        queue.push(dep);
      }
    }
  }

  for (const id of allIds) {
    if (indegree.get(id) > 0) {
      // find cycle participants
      const cycle = findCycle(id, graph, levels);
      throw new Error(`Cyclic dependency involving task "${cycle[0]}"`);
    }
  }

  // Group by level (wave = level)
  const waves: Map<number, string[]> = new Map();
  for (const id of allIds) {
    const lvl = levels.get(id)!;
    const arr = waves.get(lvl) ?? [];
    arr.push(id);
    waves.set(lvl, arr);
  }

  const result: string[][] = [];
  for (let lvl = 0; lvl <= maxLevel; lvl++) {
    const ids = waves.get(lvl);
    if (ids) {
      const sorted = [...ids].sort();
      result.push(sorted);
    }
  }

  return result;
}

// simple DFS to find one node in a cycle reachable from start
function findCycle(start: string, graph: Map<string, string[]>, levels: Map<string, number>): string[] {
  const visited = new Set<string>();
  const stack = ['start'];
  const path: string[] = [];

  while (stack.length > 0) {
    const cur = stack.pop()!;
    if (cur === 'start') continue; // special marker
    if (visited.has(cur)) {
      // find cycle segment
      const idx = path.indexOf(cur);
      if (idx !== -1) {
        return path.slice(idx);
      }
    }
    if (visited.has(cur)) continue;
    visited.add(cur);
    path.push(cur);
    const deps = graph.get(cur);
    if (deps) {
      for (const dep of deps) {
        if (!visited.has(dep)) {
          stack.push(dep);
        }
      }
    }
  }

  // fallback simple BFS detection
  // Since cycle must exist, return first id with indegree>0
  return [start];
}
