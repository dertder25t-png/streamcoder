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
  const [index, setIndex] = useState<number>(0);
  const history = useRef<T[]>([initialValue]);
  const latestValue = useRef<T>(initialValue);

  const setState = useCallback((next: T | ((prev: T) => T)) => {
    if (typeof next === 'function') {
      next = (next as (prev: T) => T)(latestValue.current);
    }
    if (Object.is(latestValue.current, next)) {
      return;
    }
    latestValue.current = next;
    if (index === history.current.length - 1) {
      history.current.push(next);
    } else {
      history.current = history.current.slice(0, index + 1).concat(next);
    }
    if (history.current.length > maxHistory) {
      history.current.shift();
    }
    setIndex(index + 1);
  }, [index, maxHistory]);

  const undo = useCallback(() => {
    if (canUndo()) {
      setIndex(index - 1);
    }
  }, [index]);

  const redo = useCallback(() => {
    if (canRedo()) {
      setIndex(index + 1);
    }
  }, [index]);

  const canUndo = useCallback(() => index > 0, [index]);

  const canRedo = useCallback(() => index < history.current.length - 1, [index]);

  const reset = useCallback(() => {
    history.current = [initialValue];
    setIndex(0);
  }, [initialValue]);

  return {
    state: history.current[index],
    set: setState,
    undo,
    redo,
    canUndo,
    canRedo,
    reset,
  };
}
