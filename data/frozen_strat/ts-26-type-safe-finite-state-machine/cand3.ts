type StateMachineConfig<S extends string, E extends string> = {
    initial: S;
    transitions: { [state in S]: { [event in E]: { target: S; guard?: () => boolean } } };
};

export function createStateMachine<S extends string, E extends string>(config: StateMachineConfig<S, E>): {
    getState: () => S;
    can: (event: E) => boolean;
    send: (event: E) => boolean;
} {
    const { initial, transitions } = config;
    let currentState = initial;

    const getState = (): S => currentState;

    const can = (event: E): boolean => {
        return transitions[currentState] && transitions[currentState][event] !== undefined;
    };

    const send = (event: E): boolean => {
        if (!can(event)) return false;

        const { target, guard } = transitions[currentState][event];
        if (guard && !guard()) return false;

        currentState = target;
        return true;
    };

    return { getState, can, send };
}
