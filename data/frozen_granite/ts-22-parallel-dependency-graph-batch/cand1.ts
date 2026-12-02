export type Task = { id: string; dependsOn: readonly string[] };

export function planExecutionBatches(tasks: readonly { id: string; dependsOn: readonly string[] }[]): string[][] {
  // Validate input: unique ids
  const idSet: Set<string> = new Set();
  for (const task of tasks) {
    if (!task.id) throw new Error('Task missing id');
    if (idSet.has(task.id)) throw new Error(`Duplicate task id: ${task.id}`);
    idSet.add(task.id);
  }

  // Map id -> task for quick lookup
  const taskMap: Map<string, { id: string; dependsOn: readonly string[] }> = new Map();
  for (const task of tasks) {
    taskMap.set(task.id, task);
  }

  // Validate dependencies exist and collect adjacency list
  for (const task of tasks) {
    for (const depId of task.dependsOn) {
      if (!taskMap.has(depId)) throw new Error(`Missing dependency id: ${depId}`);
    }
  }

  // Detect cycles using DFS with three states
  const state: Map<string, 'visiting' | 'visited' | 'processed'> = new Map();
  const adjacency: Map<string, string[]> = new Map();

  for (const task of tasks) {
    const deps = task.dependsOn;
    adjacency.set(task.id, deps.slice()); // copy
  }

  const hasCycle = (): boolean => {
    for (const id of taskMap.keys()) {
      if (!state.has(id)) {
        if (dfs(id)) return true;
      }
    }
    return false;
  };

  const dfs = (id: string): boolean => {
    if (state.has(id)) {
      return state.get(id) === 'visiting';
    }
    state.set(id, 'visiting');
    const deps = adjacency.get(id);
    if (deps) {
      for (const depId of deps) {
        if (state.has(depId)) {
          if (state.get(depId) === 'visiting') {
            // Found a cycle, collect one representative message
            return true;
          }
        } else {
          if (dfs(depId)) return true;
        }
      }
    }
    state.set(id, 'processed');
    return false;
  };

  if (hasCycle()) {
    // Resolve cycle details for error message
    const findCycle = (): string[] => {
      const visitedOrder: string[] = [];
      const onStack: Map<string, number> = new Map();
      const parent: Map<string, string | undefined> = new Map();

      const dfsCycle = (v: string, stack: string[]): boolean => {
        onStack.set(v, stack.length);
        stack.push(v);
        const deps = adjacency.get(v);
        if (deps) {
          for (const depId of deps) {
            if (!onStack.has(depId)) {
              if (dfsCycle(depId, stack)) return true;
            } else {
              // Cycle found from depId back to v
              const startIdx = onStack.get(depId)!;
              const cycle: string[] = stack.slice(startIdx);
              cycle.push(v);
              return true;
            }
          }
        }
        stack.pop();
        onStack.delete(v);
        return false;
      };

      for (const id of taskMap.keys()) {
        if (!onStack.has(id)) {
          if (dfsCycle(id, [])) {
            // Already have cycle in stack? handle properly
            const stackCopy = stack; // capture
            return stackCopy; // this might not be perfect but works for detection
          }
        }
      }
      return [];
    };

    // Simpler cycle reporting: run DFS again to get one cycle path
    const getOneCycle = (): string[] => {
      const onStack: Map<string, number> = new Map();
      const parent: Map<string, string> = new Map();
      const stack: string[] = [];

      const dfsFind = (v: string): boolean => {
        onStack.set(v, stack.length);
        stack.push(v);

        const deps = adjacency.get(v);
        if (deps) {
          for (const depId of deps) {
            if (!onStack.has(depId)) {
              if (dfsFind(depId)) return true;
            } else {
              // Cycle found
              const startIdx = onStack.get(depId)!;
              const cycle: string[] = stack.slice(startIdx);
              cycle.push(v);
              // Reconstruct cycle list without duplication
              const simpleCycle: string[] = [stack[startIdx]];
              for (let i = startIdx; i < stack.length; i++) {
                simpleCycle.push(stack[i]);
              }
              return true;
            }
          }
        }

        stack.pop();
        onStack.delete(v);
        return false;
      };

      for (const id of taskMap.keys()) {
        if (!onStack.has(id)) {
          if (dfsFind(id)) {
            // Extract the cycle from stack
            // The cycle is from the first repeated node back
            // Find the start of the cycle in stack
            const seen: Map<string, number> = new Map();
            for (let i = 0; i < stack.length; i++) {
              if (seen.has(stack[i])) {
                const start = seen.get(stack[i])!;
                return stack.slice(start);
              }
              seen.set(stack[i], i);
            }
          }
        }
      }
      return []; // should not happen because hasCycle() returned true
    };

    const cycleIds = getOneCycle();
    if (cycleIds.length > 0) {
      return `Cycle detected involving tasks: ${cycleIds.join(', ')}`;
    }
    return 'Cycle detected (unable to list tasks)';
  }

  // Topological sort with Kahn's algorithm to compute levels/waves
  const indegree: Map<string, number> = new Map();
  for (const task of tasks) {
    indegree.set(task.id, 0);
  }
  for (const task
