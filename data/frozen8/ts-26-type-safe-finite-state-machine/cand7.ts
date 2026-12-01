type StateMachineConfig<S extends string> = {
  initial: S;
  transitions: { [state in S]: { [event in S]?: { target: S; guard?: () => boolean } } };
};

export function createStateMachine<S extends string>(config: StateMachineConfig<S>): {
  getState: () => S;
  can: (event: S) => boolean;
  send: (event: S) => boolean;
} {
  let currentState: S = config.initial;

  const getState = (): S => currentState;

  const can = (event: S): boolean => {
    const transition = config.transitions[currentState]?.[event];
    return Boolean(transition);
  };

  const send = (event: S): boolean => {
    const transition = config.transitions[currentState]?.[event];
    if (transition && (transition.guard ? transition.guard() : true)) {
      currentState = transition.target;
      return true;
    }
    return false;
  };

  return { getState, can, send };
}
