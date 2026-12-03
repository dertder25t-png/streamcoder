import { useState, useCallback, useRef } from 'react';

// Edge cases to consider:
// - What happens if initialValue is a mutable object?
// - How should the history handle nested objects or arrays?
// - What if maxHistory is less than 1?
// - How should the undo and redo functions handle the case when there's no history?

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

  const canUndo = currentIndexRef.current > 0;
  const canRedo = futureRef.current.length > 0;

  const set = useCallback((next: T | ((prev: T) => T)) => {
    const prev = historyRef.current[currentIndexRef.current];
    let nextState: T;

    if (typeof next === 'function') {
      nextState = (next as (prev: T) => T)(prev);
    } else {
      nextState = next;
    }

    if (Object.is(prev, nextState)) return;

    historyRef.current = historyRef.current.slice(0, currentIndexRef.current + 1);
    historyRef.current.push(nextState);
    futureRef.current = [];

    if (historyRef.current.length > maxHistory) {
      historyRef.current.shift();
    }

    setState(nextState);
  }, [maxHistory]);

  const undo = useCallback(() => {
    if (!canUndo) return;

    currentIndexRef.current--;
    futureRef.current.unshift(historyRef.current[currentIndexRef.current + 1]);
    setState(historyRef.current[currentIndexRef.current]);
  }, []);

  const redo = useCallback(() => {
    if (!canRedo) return;

    currentIndexRef.current++;
    historyRef.current.push(futureRef.current.shift()!);
    setState(historyRef.current[currentIndexRef.current]);
  }, []);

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
