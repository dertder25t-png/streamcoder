import { useRef, useEffect } from 'react';

export function createTypedBus<Events extends Record<string, unknown>>() {
    const listeners = useRef<{ [E in keyof Events]?: Array<(payload: Events[E]) => void> }>({});

    const on = <E extends keyof Events>(eventName: E, listener: (payload: Events[E]) => void): () => void => {
        if (!listeners.current[eventName]) {
            listeners.current[eventName] = [];
        }
        listeners.current[eventName]!.push(listener);

        return () => {
            if (listeners.current[eventName]) {
                listeners.current[eventName] = listeners.current[eventName]!.filter(l => l !== listener);
            }
        };
    };

    const once = <E extends keyof Events>(eventName: E, listener: (payload: Events[E]) => void): () => void => {
        const unsubscribe = on(eventName, (payload) => {
            listener(payload);
            unsubscribe();
        });
        return unsubscribe;
    };

    const emit = <E extends keyof Events>(eventName: E, payload?: Events[E]): void => {
        const eventListeners = listeners.current[eventName];
        if (eventListeners) {
            eventListeners.forEach(listener => {
                try {
                    listener(payload!);
                } catch (error) {
                    if (error instanceof Error) {
                        console.error(`Error in event listener for ${eventName}: ${error.message}`);
                    } else {
                        console.error(`Error in event listener for ${eventName}:`, error);
                    }
                }
            });
        }
    };

    return { on, once, off: on, emit };
}
