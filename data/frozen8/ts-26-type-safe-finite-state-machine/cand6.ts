type MachineConfig<S extends string, E extends string> = {
  initial: S;
  transitions: {
    [state in S]: {
      [event in E]: {
        target: S;
        guard?: () => boolean;
      };
    };
  };
};

export function createStateMachine<S extends string, E extends string>(
  config: MachineConfig<S, E>
) {
  let currentState: S = config.initial;

  function getState(): S {
    return currentState;
  }

  function can(event: E): boolean {
    const transition = config.transitions[currentState][event];
    return transition !== undefined && (transition.guard ? transition.guard() : true);
  }

  function send(event: E): boolean {
    const transition = config.transitions[currentState][event];
    if (transition && (transition.guard ? transition.guard() : true)) {
      currentState = transition.target;
      return true;
    }
    return false;
  }

  return {
    getState,
    can,
    send,
  };
}
