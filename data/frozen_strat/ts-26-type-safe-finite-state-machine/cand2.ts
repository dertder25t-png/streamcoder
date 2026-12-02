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
) {
  let currentState: S = config.initial;

  function getState(): S {
    return currentState;
  }

  function can(event: E): boolean {
    const transitions = config.transitions[currentState];
    return transitions && transitions[event] !== undefined;
  }

  function send(event: E): boolean {
    const transitions = config.transitions[currentState];
    if (transitions && transitions[event]) {
      const { target, guard = () => true } = transitions[event];
      if (guard()) {
        currentState = target;
        return true;
      }
    }
    return false;
  }

  return {
    getState,
    can,
    send,
  };
}
