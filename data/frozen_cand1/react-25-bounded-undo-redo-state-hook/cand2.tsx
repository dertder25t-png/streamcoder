import { useState, useCallback, useRef } from 'react';

// Trickiest edge cases:
// - Handling functional updates with no change (Object.is(prev, next) true)
// - Ensuring that undoing resets the redo stack
// - Managing the history size to not exceed maxHistory
// - Maintaining stable function identities for set, undo, redo, reset

export function useUndoableState<T>(initialValue: T, maxHistory: number = 50): {
  state: T;
  set: (next: T | ((prev: T) => T)) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  reset: () => void;
} {
  const [currentState, setCurrentState] = useState<T>(initialValue);
  const historyRef = useRef<Array<T>>([initialValue]);
  const futureRef = useRef<Array<T>>([]);
  const historyIndexRef = useRef<number>(0);

  const set = useCallback((next: T | ((prev: T) => T)) => {
    let nextState: T;
    if (typeof next === 'function') {
      nextState = next(currentState);
    } else {
      nextState = next;
    }

    if (Object.is(nextState, currentState)) {
      return;
    }

    historyRef.current = historyRef.current.slice(0, historyIndexRef.current + 1);
    historyRef.current.push(nextState);
    futureRef.current = [];

    if (historyRef.current.length > maxHistory) {
      historyRef.current.shift();
      historyIndexRef.current--;
    }

    setCurrentState(nextState);
  }, [currentState, maxHistory]);

  const undo = useCallback(() => {
    if (historyIndexRef.current > 0) {
      futureRef.current.push(historyRef.current[historyIndexRef.current]);
      historyIndexRef.current--;
      setCurrentState(historyRef.current[historyIndexRef.current]);
    }
  }, []);

  const redo = useCallback(() => {
    if (futureRef.current.length > 0) {
      historyRef.current.push(futureRef.current[0]);
      futureRef.current.shift();
      setCurrentState(historyRef.current[historyRef.current.length - 1]);
      historyIndexRef.current++;
    }
  }, []);

  const reset = useCallback(() => {
    historyRef.current = [initialValue];
    futureRef.current = [];
    historyIndexRef.current = 0;
    setCurrentState(initialValue);
  }, [initialValue]);

  return {
    state: currentState,
    set,
    undo,
    redo,
    canUndo: historyIndexRef.current > 0,
    canRedo: futureRef.current.length > 0,
    reset,
  };
}
