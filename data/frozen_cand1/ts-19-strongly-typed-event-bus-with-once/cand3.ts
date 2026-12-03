// Tricky edge cases:
// - Ensuring that listeners are called synchronously within the same emit cycle.
// - Handling idempotent unsubscribe functions.
// - Managing events with void payloads versus those with payloads.
// - Ensuring that listeners added or removed during an emit cycle do not affect the current cycle.

import { useEffect, useRef } from 'react';

type Listener<E> = E extends void ? () => void : (payload: E) => void;

interface Bus<Events extends Record<string, unknown>> {
  on<Event extends keyof Events>(event: Event, listener: Listener<Events[Event]>): () => void;
  once<Event extends keyof Events>(event: Event, listener: Listener<Events[Event]>): () => void;
  off<Event extends keyof Events>(event: Event, listener: Listener<Events[Event]>): void;
  emit<Event extends keyof Events>(event: Event, payload?: Events[Event]): void;
}

export function createTypedBus<Events extends Record<string, unknown>>(): Bus<Events> {
  const listenersRef = useRef<Record<string, Listener<unknown>[]}}>({});

  const on: Bus<Events>['on'] = (event, listener) => {
    const eventListeners = listenersRef.current[event] || [];
    eventListeners.push(listener);
    listenersRef.current[event] = eventListeners;

    return () => {
      off(event, listener);
    };
  };

  const once: Bus<Events>['once'] = (event, listener) => {
    const wrappedListener: Listener<unknown> = (payload) => {
      listener(payload as Events[Event]);
      off(event, wrappedListener);
    };
    return on(event, wrappedListener);
  };

  const off: Bus<Events>['off'] = (event, listener) => {
    const eventListeners = listenersRef.current[event];
    if (eventListeners) {
      const index = eventListeners.indexOf(listener);
      if (index !== -1) {
        eventListeners.splice(index, 1);
      }
    }
  };

  const emit: Bus<Events>['emit'] = (event, payload) => {
    const eventListeners = listenersRef.current[event];
    if (eventListeners) {
      const snapshot = [...eventListeners];
      for (const listener of snapshot) {
        if (payload === undefined) {
          (listener as () => void)();
        } else {
          (listener as (payload: Events[Event]) => void)(payload);
        }
      }
    }
  };

  return { on, once, off, emit };
}
