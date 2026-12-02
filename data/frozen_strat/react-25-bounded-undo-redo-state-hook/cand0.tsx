import { useState, useCallback, useRef } from 'react';

export function useUndoableState<T>(initialValue: T, maxHistory: number = 50) {
  const [state, setState] = useState<T>(initialValue);
  const historyRef = useRef<T[]>([initialValue]);
  const futureRef = useRef<T[]>([]);
  const currentIndexRef = useRef<number>(0);

  const set = useCallback((next: T | ((prev: T) => T)) => {
    let nextState: T;
    if (typeof next === 'function') {
      nextState = next(state);
    } else {
      nextState = next;
    }

    if (Object.is(state, nextState)) {
      return;
    }

    historyRef.current = historyRef.current.slice(0, currentIndexRef.current + 1);
    historyRef.current.push(nextState);
    currentIndexRef.current = historyRef.current.length - 1;

    if (historyRef.current.length > maxHistory) {
      historyRef.current.shift();
    }

    futureRef.current = [];
    setState(nextState);
  }, [state, maxHistory]);

  const undo = useCallback(() => {
    if (currentIndexRef.current > 0) {
      futureRef.current.push(historyRef.current[currentIndexRef.current]);
      currentIndexRef.current--;
      setState(historyRef.current[currentIndexRef.current]);
    }
  }, []);

  const redo = useCallback(() => {
    if (futureRef.current.length > 0) {
      historyRef.current.push(futureRef.current[0]);
      currentIndexRef.current++;
      setState(historyRef.current[currentIndexRef.current]);
      futureRef.current.shift();
    }
  }, []);

  const canUndo = currentIndexRef.current > 0;
  const canRedo = futureRef.current.length > 0;

  const reset = useCallback(() => {
    historyRef.current = [initialValue];
    futureRef.current = [];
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
