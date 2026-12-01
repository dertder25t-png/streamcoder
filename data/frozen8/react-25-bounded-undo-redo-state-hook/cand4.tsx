import { useState, useCallback } from 'react';

type HistoryEntry<T> = {
  state: T;
  index: number;
};

export function useUndoableState<T>(initialValue: T, maxHistory: number = 50) {
  const [history, setHistory] = useState<HistoryEntry<T>[]>([{ state: initialValue, index: 0 }]);
  const [current, setCurrent] = useState<HistoryEntry<T>>({ state: initialValue, index: 0 });

  const set = useCallback((next: T | ((prev: T) => T)) => {
    let newState: T;
    if (typeof next === 'function') {
      newState = next(current.state);
    } else {
      newState = next;
    }

    if (Object.is(current.state, newState)) {
      return;
    }

    const newHistory = [...history.slice(0, current.index + 1)];
    newHistory.push({ state: newState, index: newHistory.length - 1 });

    if (newHistory.length > maxHistory) {
      newHistory.shift();
    }

    setHistory(newHistory);
    setCurrent({ state: newState, index: newHistory.length - 1 });
  }, [history, current, maxHistory]);

  const undo = useCallback(() => {
    if (current.index > 0) {
      setCurrent({ state: history[current.index - 1].state, index: current.index - 1 });
    }
  }, [history, current]);

  const redo = useCallback(() => {
    if (current.index < history.length - 1) {
      setCurrent({ state: history[current.index + 1].state, index: current.index + 1 });
    }
  }, [history, current]);

  const canUndo = current.index > 0;
  const canRedo = current.index < history.length - 1;

  const reset = useCallback(() => {
    setHistory([{ state: initialValue, index: 0 }]);
    setCurrent({ state: initialValue, index: 0 });
  }, [initialValue]);

  return { state: current.state, set, undo, redo, canUndo, canRedo, reset };
}
