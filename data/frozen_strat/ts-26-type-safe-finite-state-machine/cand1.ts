type StateMachineConfig<S extends string, E extends string> = {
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

export function createStateMachine<S extends string, E extends string>(config: StateMachineConfig<S, E>): {
  getState: () => S;
  can: (event: E) => boolean;
  send: (event: E) => boolean;
} {
  let currentState: S = config.initial;

  const getTransition = (state: S, event: E): { target: S; guard?: () => boolean } | undefined => {
    return config.transitions[state]?.[event];
  };

  const getState = (): S => currentState;

  const can = (event: E): boolean => {
    const transition = getTransition(currentState, event);
    return transition !== undefined && (transition.guard ? transition.guard() : true);
  };

  const send = (event: E): boolean => {
    const transition = getTransition(currentState, event);
    if (transition && (transition.guard ? transition.guard() : true)) {
      currentState = transition.target;
      return true;
    }
    return false;
  };

  return { getState, can, send };
}
