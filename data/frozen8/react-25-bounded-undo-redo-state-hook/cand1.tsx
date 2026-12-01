import { useState, useCallback } from 'react';

export function useUndoableState<T>(initialValue: T, maxHistory = 50): {
  state: T;
  set: (next: T | ((prev: T) => T)) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  reset: () => void;
} {
  const [history, setHistory] = useState<[T, number][]>([[initialValue, 0]]);
  const [index, setIndex] = useState<number>(0);

  const setState = useCallback((next: T | ((prev: T) => T)) => {
    let nextState: T;
    if (typeof next === 'function') {
      nextState = (next as (prev: T) => T)(history[index][0]);
    } else {
      nextState = next;
    }

    if (Object.is(nextState, history[index][0])) {
      return;
    }

    const newHistory = history.slice(0, index + 1);
    newHistory.push([nextState, Date.now()]);
    if (newHistory.length > maxHistory) {
      newHistory.shift();
    }

    setHistory(newHistory);
    setIndex(newHistory.length - 1);
  }, [history, maxHistory]);

  const undo = useCallback(() => {
    if (index > 0) {
      setIndex(index - 1);
    }
  }, [index]);

  const redo = useCallback(() => {
    if (index < history.length - 1) {
      setIndex(index + 1);
    }
  }, [index, history]);

  const canUndo = index > 0;
  const canRedo = index < history.length - 1;

  const reset = useCallback(() => {
    setHistory([[initialValue, 0]]);
    setIndex(0);
  }, [initialValue]);

  return {
    state: history[index][0],
    set: setState,
    undo,
    redo,
    canUndo,
    canRedo,
    reset,
  };
}
