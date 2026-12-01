import React, { useState, useCallback, useRef } from 'react';

export function useUndoableState<T>(initialValue: T, maxHistory = 50) {
  const [state, setState] = useState<T>(initialValue);
  const historyRef = useRef<T[]>([initialValue]);
  const currentIndexRef = useRef<number>(0);

  const set = useCallback((next: T | ((prev: T) => T)) => {
    let nextState: T;
    if (typeof next === 'function') {
      nextState = next(state);
    } else {
      nextState = next;
    }

    if (Object.is(state, nextState)) return;

    const newHistory = historyRef.current.slice(0, currentIndexRef.current + 1);
    newHistory.push(nextState);
    if (newHistory.length > maxHistory) {
      newHistory.shift();
    }

    historyRef.current = newHistory;
    currentIndexRef.current = newHistory.length - 1;
    setState(nextState);
  }, [state, maxHistory]);

  const undo = useCallback(() => {
    if (currentIndexRef.current > 0) {
      currentIndexRef.current--;
      setState(historyRef.current[currentIndexRef.current]);
    }
  }, []);

  const redo = useCallback(() => {
    if (currentIndexRef.current < historyRef.current.length - 1) {
      currentIndexRef.current++;
      setState(historyRef.current[currentIndexRef.current]);
    }
  }, []);

  const canUndo = currentIndexRef.current > 0;
  const canRedo = currentIndexRef.current < historyRef.current.length - 1;

  const reset = useCallback(() => {
    historyRef.current = [initialValue];
    currentIndexRef.current = 0;
    setState(initialValue);
  }, [initialValue]);

  return {
    state,
    set,
    undo,
    redo,
    canUndo,
    canRedo,
    reset,
  };
}
