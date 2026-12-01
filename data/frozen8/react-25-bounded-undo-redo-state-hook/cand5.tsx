import { useState, useCallback } from 'react';

type UndoableState<T> = {
  state: T;
  set: React.Dispatch<React.SetStateAction<T>>;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  reset: () => void;
};

export function useUndoableState<T>(initialValue: T, maxHistory: number = 50): UndoableState<T> {
  const [history, setHistory] = useState<[T, ...T[]]>([initialValue]);
  const [index, setIndex] = useState(0);

  const set = useCallback((next: T | ((prev: T) => T)) => {
    if (typeof next === 'function') {
      next = next(history[index]);
    }
    if (Object.is(history[index], next)) {
      return;
    }
    const newHistory = history.slice(0, index + 1).concat(next);
    if (newHistory.length > maxHistory) {
      newHistory.shift();
    }
    setHistory(newHistory);
    setIndex(newHistory.length - 1);
  }, [history, maxHistory, index]);

  const undo = useCallback(() => {
    if (index > 0) {
      setIndex(index - 1);
    }
  }, [index]);

  const redo = useCallback(() => {
    if (index < history.length - 1) {
      setIndex(index + 1);
    }
  }, [history, index]);

  const canUndo = index > 0;
  const canRedo = index < history.length - 1;

  const reset = useCallback(() => {
    setHistory([initialValue]);
    setIndex(0);
  }, [initialValue]);

  return {
    state: history[index],
    set,
    undo,
    redo,
    canUndo,
    canRedo,
    reset,
  };
}
