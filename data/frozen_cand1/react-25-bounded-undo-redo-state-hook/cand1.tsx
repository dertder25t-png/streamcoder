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
  const history = useRef<T[]>([initialValue]);
  const future = useRef<T[]>([]);
  const currentIndex = useRef<number>(0);

  const set = useCallback((next: T | ((prev: T) => T)) => {
    if (typeof next === 'function') {
      next = next(state);
    }

    if (Object.is(state, next)) {
      return;
    }

    history.current = history.current.slice(0, currentIndex.current + 1);
    history.current.push(next);
    future.current = [];

    if (history.current.length > maxHistory) {
      history.current.shift();
    }

    setState(next);
    currentIndex.current = history.current.length - 1;
  }, [state, maxHistory]);

  const undo = useCallback(() => {
    if (currentIndex.current > 0) {
      future.current.push(history.current[currentIndex.current]);
      setState(history.current[currentIndex.current - 1]);
      currentIndex.current--;
    }
  }, []);

  const redo = useCallback(() => {
    if (future.current.length > 0) {
      history.current.push(future.current[0]);
      setState(future.current[0]);
      future.current.shift();
      currentIndex.current++;
    }
  }, []);

  const canUndo = currentIndex.current > 0;
  const canRedo = future.current.length > 0;

  const reset = useCallback(() => {
    setState(initialValue);
    history.current = [initialValue];
    future.current = [];
    currentIndex.current = 0;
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
