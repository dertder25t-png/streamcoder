import { useState, useCallback, useRef } from 'react';

type HistoryEntry<T> = {
  state: T;
  index: number;
};

export function useUndoableState<T>(initialValue: T, maxHistory: number = 50): {
  state: T;
  set: (next: T | ((prev: T) => T)) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  reset: () => void;
} {
  const [history, setHistory] = useState<HistoryEntry<T>[]>([{ state: initialValue, index: 0 }]);
  const currentIndex = useRef<number>(0);

  const set = useCallback((next: T | ((prev: T) => T)) => {
    const prev = history[currentIndex.current].state;
    const nextState = typeof next === 'function' ? next(prev) : next;

    if (Object.is(prev, nextState)) return;

    const newHistory = history.slice(0, currentIndex.current + 1);
    newHistory.push({ state: nextState, index: newHistory.length - 1 });

    if (newHistory.length > maxHistory) {
      newHistory.shift();
    }

    setHistory(newHistory);
    currentIndex.current = newHistory.length - 1;
  }, [history, maxHistory]);

  const undo = useCallback(() => {
    if (currentIndex.current > 0) {
      currentIndex.current--;
      setHistory(prevHistory => prevHistory.map((entry, index) => ({ ...entry, index })));
    }
  }, []);

  const redo = useCallback(() => {
    if (currentIndex.current < history.length - 1) {
      currentIndex.current++;
      setHistory(prevHistory => prevHistory.map((entry, index) => ({ ...entry, index })));
    }
  }, [history]);

  const canUndo = currentIndex.current > 0;
  const canRedo = currentIndex.current < history.length - 1;

  const reset = useCallback(() => {
    setHistory([{ state: initialValue, index: 0 }]);
    currentIndex.current = 0;
  }, [initialValue]);

  return {
    state: history[currentIndex.current].state,
    set,
    undo,
    redo,
    canUndo,
    canRedo,
    reset,
  };
}
