import { useEffect, useRef } from 'react';

type Listener<T> = (data: T) => void;
type Unsubscribe = () => void;

interface TypedBus<Events extends Record<string, unknown>> {
  on<T extends keyof Events>(event: T, listener: Listener<Events[T]>): Unsubscribe;
  once<T extends keyof Events>(event: T, listener: Listener<Events[T]>): Unsubscribe;
  off<T extends keyof Events>(event: T, listener: Listener<Events[T]>): void;
  emit<T extends keyof Events>(event: T, payload?: Events[T]): void;
}

function createTypedBus<Events extends Record<string, unknown>>(): TypedBus<Events> {
  const listeners = new Map<keyof Events, Set<Listener<Events[keyof Events]>>>();

  const on = <T extends keyof Events>(event: T, listener: Listener<Events[T]>): Unsubscribe => {
    if (!listeners.has(event)) {
      listeners.set(event, new Set());
    }
    const listenerSet = listeners.get(event)!;
    listenerSet.add(listener);
    return () => {
      listenerSet.delete(listener);
      if (listenerSet.size === 0) {
        listeners.delete(event);
      }
    };
  };

  const once = <T extends keyof Events>(event: T, listener: Listener<Events[T]>): Unsubscribe => {
    const onceListener: Listener<Events[T]> = (data) => {
      listener(data);
      off(event, onceListener);
    };
    return on(event, onceListener);
  };

  const off = <T extends keyof Events>(event: T, listener: Listener<Events[T]>): void => {
    const listenerSet = listeners.get(event);
    if (listenerSet) {
      listenerSet.delete(listener);
      if (listenerSet.size === 0) {
        listeners.delete(event);
      }
    }
  };

  const emit = <T extends keyof Events>(event: T, payload?: Events[T]): void => {
    const listenerSet = listeners.get(event);
    if (listenerSet) {
      const snapshot = new Set(listenerSet);
      snapshot.forEach(listener => {
        listener(payload);
      });
    }
  };

  return { on, once, off, emit };
}

export { createTypedBus };
