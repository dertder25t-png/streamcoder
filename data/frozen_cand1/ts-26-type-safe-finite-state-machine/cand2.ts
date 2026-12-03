// The trickiest edge cases are:
// - Handling state and event names that are not declared in the transitions table.
// - Ensuring that the state machine does not mutate its state when a guard condition fails.
// - Providing a clear TypeScript error when an undeclared state name or event is used.

// Boundary inputs are:
// - An empty transitions table.
// - A state or event that is not present in the transitions table.
// - A guard condition that throws an error.

// Cleanup requirements are:
// - Ensuring that all state names and event names used in the transitions table are valid.
// - Ensuring that the state machine does not hold any references to the transitions table after it has been used.

export function createStateMachine<S extends string>(config: {
  initial: S;
  transitions: {
    [state in S]: {
      [event in S]: { target: S; guard?: () => boolean };
    };
  };
}): {
  getState: () => S;
  can: (event: S) => boolean;
  send: (event: S) => boolean;
} {
  const { initial, transitions } = config;
  let currentState: S = initial;

  function getState(): S {
    return currentState;
  }

  function can(event: S): boolean {
    if (!transitions[currentState] || !transitions[currentState][event]) {
      return false;
    }
    const transition = transitions[currentState][event];
    return transition.guard ? transition.guard() : true;
  }

  function send(event: S): boolean {
    if (!transitions[currentState] || !transitions[currentState][event]) {
      return false;
    }
    const transition = transitions[currentState][event];
    if (transition.guard && !transition.guard()) {
      return false;
    }
    currentState = transition.target;
    return true;
  }

  return {
    getState,
    can,
    send,
  };
}
