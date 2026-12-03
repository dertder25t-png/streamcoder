import { useState, useCallback, useRef } from 'react';

// Tricky edge cases:
// - What if initialValue is an object and is mutated directly?
// - How to handle functional updates that return the same value as the current state?
// - What happens when maxHistory is reached and an undo is performed?

export function useUndoableState<T>(initialValue: T, maxHistory: number = 50) {
  const [state, setState] = useState<T>(initialValue);
  const historyRef = useRef<T[]>([initialValue]);
  const indexRef = useRef<number>(0);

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

    historyRef.current = historyRef.current.slice(0, indexRef.current + 1);
    historyRef.current.push(nextState);
    indexRef.current = historyRef.current.length - 1;

    if (historyRef.current.length > maxHistory) {
      historyRef.current.shift();
    }

    setState(nextState);
  }, [state, maxHistory]);

  const undo = useCallback(() => {
    if (indexRef.current > 0) {
      indexRef.current--;
      setState(historyRef.current[indexRef.current]);
    }
  }, []);

  const redo = useCallback(() => {
    if (indexRef.current < historyRef.current.length - 1) {
      indexRef.current++;
      setState(historyRef.current[indexRef.current]);
    }
  }, []);

  const canUndo = indexRef.current > 0;
  const canRedo = indexRef.current < historyRef.current.length - 1;

  const reset = useCallback(() => {
    historyRef.current = [initialValue];
    indexRef.current = 0;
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
