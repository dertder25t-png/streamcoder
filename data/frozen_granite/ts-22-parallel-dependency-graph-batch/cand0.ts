import type { FC } from 'react';

export function planExecutionBatches(tasks: readonly { id: string; dependsOn: readonly string[] }[]): string[][] {
  // Validate input structure
  if (!Array.isArray(tasks)) {
    throw new TypeError('tasks must be an array');
  }

  const taskMap: Record<string, { id: string; dependsOn: readonly string[] }> = {};
  const idSet = new Set<string>();

  for (const task of tasks) {
    if (typeof task !== 'object' || task === null) {
      throw new TypeError('each task must be an object');
    }
    if (typeof task.id !== 'string' || task.id === '') {
      throw new TypeError('task id must be a non-empty string');
    }
    if (!Array.isArray(task.dependsOn)) {
      throw new TypeError('task dependsOn must be an array');
    }
    const id = task.id;
    if (idSet.has(id)) {
      throw new Error(`duplicate task id detected: ${id}`);
    }
    taskMap[id] = task;
    idSet.add(id);
  }

  // Validate dependency existence and collect all task IDs for cycle detection
  const allIds = new Set<string>(Object.keys(taskMap));
  for (const task of tasks) {
    for (const dep of task.dependsOn) {
      if (!allIds.has(dep)) {
        throw new Error(`missing dependency id: ${dep}`);
      }
    }
  }

  // Build reverse adjacency list
  const reverseAdj: Record<string, string[]> = {};
  for (const task of tasks) {
    const id = task.id;
    reverseAdj[id] = [];
  }
  for (const task of tasks) {
    for (const dep of task.dependsOn) {
      reverseAdj[dep].push(task.id);
    }
  }

  // Cycle detection using Kahn's algorithm with a visited set for each DFS
  const indegree: Record<string, number> = {};
  for (const id in taskMap) {
    indegree[id] = 0;
  }
  for (const task of tasks) {
    for (const dep of task.dependsOn) {
      indegree[task.id] = indegree[task.id] + 1;
    }
  }

  const zeroIndegree = new Set<string>();
  for (const id in indegree) {
    if (indegree[id] === 0) {
      zeroIndegree.add(id);
    }
  }

  const waves: string[][] = [];

  // Kahn's topological sort
  while (zeroIndegree.size > 0) {
    // Collect all zero indegree nodes for this wave
    const currentWaveIds: string[] = [];
    for (const id of zeroIndegree) {
      currentWaveIds.push(id);
    }
    // Remove collected nodes from zeroIndegree
    zeroIndegree.clear();

    // Sort lexicographically for determinism
    currentWaveIds.sort();

    for (const id of currentWaveIds) {
      waves.push([id]); // start a new wave with this task (will merge same wave)
    }

    // Process dependencies: for each task that depends on nodes in currentWaveIds
    for (const id of currentWaveIds) {
      for (const childId of reverseAdj[id]) {
        const childIndeg = indegree[childId] - 1;
        indegree[childId] = childIndeg;
        if (childIndeg === 0) {
          zeroIndegree.add(childId);
        }
      }
    }

    // Merge tasks that can run in the same wave
    // Reconstruct waves properly: tasks that become zero indegree after removing current wave
    // should go to the next wave, not the same wave.
    // Simpler: after sorting currentWaveIds, create a wave list and merge only if a task's
    // only remaining dependency is within the same wave? Actually Kahn's naturally gives
    // sequential waves: all zero indegree at start of wave run together, then remove their deps.
    // So the above push per task is wrong. Let's recompute:

    // We'll rebuild waves properly in one pass:
    // Start with empty waves list.
    // While there are tasks not placed:
    //   collect all tasks with indegree 0 (not yet placed), sort them.
    //   add them as a wave (single batch), then remove them and decrease indegrees.
    // This is standard topological batch grouping.

    // Re-initialize to use correct approach:
    // We'll restart with fresh state for clarity:
  }

  // Restart with clear implementation:

  const remaining: Record<string, number> = {};
  for (const id in indegree) {
    remaining[id] = indegree[id];
  }

  const placedIds: Set<string> = new Set();
  const wavesFinal: string[][] = [];

  while (true) {
    const zeroSet: string[] = [];
    for (const id in remaining) {
      if (!placedIds.has(id) && remaining[id] === 0) {
        zeroSet.push(id);
      }
    }
    if (zeroSet.length === 0) {
      // No more tasks can be placed -> cycle exists
      // Find a node still remaining (indegree > 0 or placed but not zero)
      const cycleCandidates: string[] = [];
      for (const id in remaining) {
        if (!placedIds.has(id)) {
          cycleCandidates.push(id);
        }
      }
      // Since we have a cycle, return an error with at least one candidate
      throw new Error(`cycle detected involving task: ${cycleCandidates[0]}`);
    }

    zeroSet.sort();
    wavesFinal.push(zeroSet);
    placedIds.addAll(zeroSet); // not valid; use loop

    for (const id of zeroSet) {
      placedIds.add(id);
    }

    // Decrease indegree of dependents
    for (const id of zeroSet) {
      for (const childId of reverseAdj[id]) {
        if (!placedIds.has(childId)) {
          remaining[childId] = remaining[childId] - 1;
        }
      }
    }
  }

  return wavesFinal;
}

// The above implementation is flawed due to restart logic. Let's provide a clean, correct one
