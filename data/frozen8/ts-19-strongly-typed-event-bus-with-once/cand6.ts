import { useEffect, useRef } from 'react';

type BusListeners<Events extends Record<string, unknown>> = {
  [Event in keyof Events]?: Array<(payload: Events[Event]) => void>;
};

export function createTypedBus<Events extends Record<string, unknown>>() {
  const listeners = useRef<BusListeners<Events>>({});

  const on = <Event extends keyof Events>(
    event: Event,
    listener: (payload: Events[Event]) => void
  ): (() => void) => {
    if (!listeners.current[event]) {
      listeners.current[event] = [];
    }
    const listenerArray = listeners.current[event]!;
    const index = listenerArray.indexOf(listener);
    if (index === -1) {
      listenerArray.push(listener);
    }
    return () => {
      const index = listenerArray.indexOf(listener);
      if (index !== -1) {
        listenerArray.splice(index, 1);
      }
    };
  };

  const once = <Event extends keyof Events>(
    event: Event,
    listener: (payload: Events[Event]) => void
  ): (() => void) => {
    const unsubscribe = on(event, (payload) => {
      listener(payload);
      unsubscribe();
    });
    return unsubscribe;
  };

  const off = <Event extends keyof Events>(event: Event, listener?: (payload: Events[Event]) => void): void => {
    if (listener) {
      const listenerArray = listeners.current[event];
      if (listenerArray) {
        const index = listenerArray.indexOf(listener);
        if (index !== -1) {
          listenerArray.splice(index, 1);
        }
      }
    } else {
      delete listeners.current[event];
    }
  };

  const emit = <Event extends keyof Events>(event: Event, payload?: Events[Event]): void => {
    const listenerArray = listeners.current[event];
    if (listenerArray) {
      listenerArray.forEach(listener => listener(payload as Events[Event]));
    }
  };

  return { on, once, off, emit };
}
