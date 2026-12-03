// The trickiest edge cases include:
// - Handling transitions to an undefined state or sending an undefined event
// - Ensuring that the initial state is valid and exists in the transition table
// - Handling cases where the guard function throws an error
// - Ensuring that the getState, can, and send functions do not mutate the machine state

type StateMachineConfig<S extends string, E extends string> = {
  initial: S;
  transitions: {
    [state in S]: {
      [event in E]: { target: S; guard?: () => boolean };
    };
  };
};

export function createStateMachine<S extends string, E extends string>(
  config: StateMachineConfig<S, E>
): {
  getState: () => S;
  can: (event: E) => boolean;
  send: (event: E) => boolean;
} {
  if (!config.transitions[config.initial]) {
    throw new Error(`Initial state ${config.initial} is not defined in transitions.`);
  }

  let currentState: S = config.initial;

  const getState = () => currentState;

  const can = (event: E): boolean => {
    const transition = config.transitions[currentState][event];
    return Boolean(transition);
  };

  const send = (event: E): boolean => {
    const transition = config.transitions[currentState][event];
    if (!transition) return false;

    try {
      if (transition.guard && !transition.guard()) return false;
    } catch (error) {
      if (error instanceof Error) {
        console.error(`Guard error for event ${event} in state ${currentState}: ${error.message}`);
      }
      return false;
    }

    currentState = transition.target;
    return true;
  };

  return { getState, can, send };
}
