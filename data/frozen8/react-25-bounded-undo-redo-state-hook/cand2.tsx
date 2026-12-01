import { useState, useCallback, useRef } from 'react';

export function useUndoableState<T>(initialValue: T, maxHistory: number = 50): {
  state: T;
  set: (next: T | ((prev: T) => T)) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  reset: () => void;
} {
  const [state, setState] = useState<T>(initialValue);
  const historyRef = useRef<T[]>([initialValue]);
  const futureRef = useRef<T[]>([]);
  const currentIndexRef = useRef<number>(0);

  const set = useCallback((next: T | ((prev: T) => T)) => {
    if (typeof next === 'function') {
      next = next(state);
    }

    if (Object.is(historyRef.current[currentIndexRef.current], next)) {
      return;
    }

    historyRef.current = historyRef.current.slice(0, currentIndexRef.current + 1);
    historyRef.current.push(next);
    futureRef.current = [];

    if (historyRef.current.length > maxHistory) {
      historyRef.current.shift();
    }

    currentIndexRef.current = historyRef.current.length - 1;
    setState(next);
  }, [maxHistory, state]);

  const undo = useCallback(() => {
    if (canUndo) {
      futureRef.current.push(historyRef.current[currentIndexRef.current]);
      setState(historyRef.current[currentIndexRef.current - 1]);
      currentIndexRef.current--;
    }
  }, []);

  const redo = useCallback(() => {
    if (canRedo) {
      setState(futureRef.current[0]);
      currentIndexRef.current++;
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
