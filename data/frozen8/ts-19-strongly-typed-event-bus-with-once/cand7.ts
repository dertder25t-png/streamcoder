import { useEffect, useRef } from 'react';

type Bus<Events extends Record<string, unknown>> = {
  on<K extends keyof Events>(event: K, listener: (payload: Events[K]) => void): () => void;
  once<K extends keyof Events>(event: K, listener: (payload: Events[K]) => void): () => void;
  off<K extends keyof Events>(event: K, listener: (payload: Events[K]) => void): void;
  emit<K extends keyof Events>(event: K, payload?: Events[K]): void;
};

export function createTypedBus<Events extends Record<string, unknown>>(): Bus<Events> {
  const listeners = useRef<{ [K in keyof Events]?: Array<(payload: Events[K]) => void> }>({});

  const on: Bus<Events>['on'] = (event, listener) => {
    if (!listeners.current[event]) {
      listeners.current[event] = [];
    }
    listeners.current[event]!.push(listener);
    return () => {
      off(event, listener);
    };
  };

  const once: Bus<Events>['once'] = (event, listener) => {
    const onceListener = (payload: Events[K]) => {
      listener(payload);
      off(event, onceListener);
    };
    return on(event, onceListener);
  };

  const off: Bus<Events>['off'] = (event, listener) => {
    if (listeners.current[event]) {
      listeners.current[event] = listeners.current[event]!.filter(l => l !== listener);
    }
  };

  const emit: Bus<Events>['emit'] = (event, payload) => {
    if (listeners.current[event]) {
      listeners.current[event]!.forEach(listener => listener(payload!));
    }
  };

  return {
    on,
    once,
    off,
    emit,
  };
}
