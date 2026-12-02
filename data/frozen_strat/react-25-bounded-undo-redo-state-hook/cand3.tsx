import { useState, useCallback, useRef } from 'react';

interface UndoableState<T> {
  state: T;
  set: (next: T | ((prev: T) => T)) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  reset: () => void;
}

export function useUndoableState<T>(initialValue: T, maxHistory: number = 50): UndoableState<T> {
  const [history, setHistory] = useState<{ past: T[], present: T, future: T[] }>({ past: [], present: initialValue, future: [] });
  const historyRef = useRef<{ past: T[], present: T, future: T[] }>({ past: [], present: initialValue, future: [] });

  const set = useCallback((next: T | ((prev: T) => T)) => {
    if (typeof next === 'function') {
      next = next(historyRef.current.present);
    }

    if (Object.is(next, historyRef.current.present)) {
      return;
    }

    const newHistory = { ...historyRef.current, past: [...historyRef.current.past, historyRef.current.present], present: next, future: [] };
    setHistory(newHistory);
    historyRef.current = newHistory;

    if (historyRef.current.past.length > maxHistory) {
      historyRef.current.past.shift();
    }
  }, [maxHistory]);

  const undo = useCallback(() => {
    if (historyRef.current.past.length === 0) {
      return;
    }

    const newHistory = { ...historyRef.current, past: historyRef.current.past.slice(0, -1), future: [historyRef.current.present, ...historyRef.current.future] };
    setHistory(newHistory);
    historyRef.current = newHistory;
  }, []);

  const redo = useCallback(() => {
    if (historyRef.current.future.length === 0) {
      return;
    }

    const newHistory = { ...historyRef.current, past: [...historyRef.current.past, historyRef.current.present], future: historyRef.current.future.slice(1) };
    setHistory(newHistory);
    historyRef.current = newHistory;
  }, []);

  const canUndo = historyRef.current.past.length > 0;
  const canRedo = historyRef.current.future.length > 0;

  const reset = useCallback(() => {
    setHistory({ past: [], present: initialValue, future: [] });
    historyRef.current = { past: [], present: initialValue, future: [] };
  }, [initialValue]);

  return { state: historyRef.current.present, set, undo, redo, canUndo, canRedo, reset };
}
