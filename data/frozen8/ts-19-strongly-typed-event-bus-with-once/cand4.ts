import { useEffect, useRef, useState } from 'react';

interface Bus<Events extends Record<string, unknown>> {
  on: <K extends keyof Events>(event: K, listener: (payload: Events[K]) => void) => () => void;
  once: <K extends keyof Events>(event: K, listener: (payload: Events[K]) => void) => () => void;
  off: <K extends keyof Events>(event: K, listener: (payload: Events[K]) => void) => void;
  emit: <K extends keyof Events>(event: K, payload?: Events[K]) => void;
}

export function createTypedBus<Events extends Record<string, unknown>>(): Bus<Events> {
  const listenersRef = useRef<{ [K in keyof Events]?: Array<(payload: Events[K]) => void> }>({});

  const on: Bus<Events>['on'] = <K extends keyof Events>(event: K, listener: (payload: Events[K]) => void) => {
    if (!listenersRef.current[event]) {
      listenersRef.current[event] = [];
    }
    listenersRef.current[event]!.push(listener);

    return () => {
      off(event, listener);
    };
  };

  const once: Bus<Events>['once'] = <K extends keyof Events>(event: K, listener: (payload: Events[K]) => void) => {
    const onceListener = (payload: Events[K]) => {
      listener(payload);
      off(event, onceListener);
    };
    on(event, onceListener);
  };

  const off: Bus<Events>['off'] = <K extends keyof Events>(event: K, listener: (payload: Events[K]) => void) => {
    if (listenersRef.current[event]) {
      listenersRef.current[event] = listenersRef.current[event]!.filter(l => l !== listener);
    }
  };

  const emit: Bus<Events>['emit'] = <K extends keyof Events>(event: K, payload?: Events[K]) => {
    if (listenersRef.current[event]) {
      listenersRef.current[event]!.forEach(listener => {
        listener(payload!);
      });
    }
  };

  return { on, once, off, emit };
}
