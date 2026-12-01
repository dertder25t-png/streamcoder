type TransitionTable<S extends string, E extends string> = {
  [state in S]: {
    [event in E]: { target: S; guard?: () => boolean };
  };
};

type StateMachine<S extends string, E extends string> = {
  getState: () => S;
  can: (event: E) => boolean;
  send: (event: E) => boolean;
};

function createStateMachine<S extends string, E extends string>(
  config: {
    initial: S;
    transitions: TransitionTable<S, E>;
  }
): StateMachine<S, E> {
  let currentState: S = config.initial;

  const can = (event: E): boolean => {
    const transition = config.transitions[currentState][event];
    return Boolean(transition);
  };

  const send = (event: E): boolean => {
    const transition = config.transitions[currentState][event];
    if (!transition) return false;
    if (transition.guard && !transition.guard()) return false;
    currentState = transition.target;
    return true;
  };

  const getState = (): S => currentState;

  return {
    getState,
    can,
    send,
  };
}

// Example usage:
const states = ['A', 'B', 'C'] as const;
type State = typeof states[number];

const events = ['a', 'b', 'c'] as const;
type Event = typeof events[number];

const config: {
  initial: State;
  transitions: TransitionTable<State, Event>;
} = {
  initial: 'A',
  transitions: {
    A: {
      a: { target: 'B' },
      b: { target: 'A' },
    },
    B: {
      a: { target: 'A' },
      c: { target: 'C', guard: () => Math.random() > 0.5 },
    },
    C: {
      b: { target: 'B' },
    },
  },
};

const machine = createStateMachine(config);

console.log(machine.getState()); // 'A'
console.log(machine.can('a')); // true
console.log(machine.send('a')); // true
console.log(machine.getState()); // 'B'
console.log(machine.can('c')); // true
console.log(machine.send('c')); // depends on the guard condition
console.log(machine.getState()); // 'B' or 'C'
