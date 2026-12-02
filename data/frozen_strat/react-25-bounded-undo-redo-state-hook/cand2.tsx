import { useState, useCallback, useRef, useEffect } from 'react';

export function useUndoableState<T>(initialValue: T, maxHistory = 50) {
  const [state, setState] = useState<T>(initialValue);
  const historyRef = useRef<Array<T>>([initialValue]);
  const pointerRef = useRef<number>(0);

  const set = useCallback((next: T | ((prev: T) => T)) => {
    let nextValue: T;
    if (typeof next === 'function') {
      nextValue = (next as (prev: T) => T)(state);
    } else {
      nextValue = next;
    }

    if (Object.is(state, nextValue)) return;

    if (pointerRef.current < historyRef.current.length - 1) {
      historyRef.current = historyRef.current.slice(0, pointerRef.current + 1);
    }

    historyRef.current.push(nextValue);
    if (historyRef.current.length > maxHistory) {
      historyRef.current.shift();
    }

    pointerRef.current = historyRef.current.length - 1;
    setState(nextValue);
  }, [state, maxHistory]);

  const undo = useCallback(() => {
    if (pointerRef.current > 0) {
      pointerRef.current--;
      setState(historyRef.current[pointerRef.current]);
    }
  }, []);

  const redo = useCallback(() => {
    if (pointerRef.current < historyRef.current.length - 1) {
      pointerRef.current++;
      setState(historyRef.current[pointerRef.current]);
    }
  }, []);

  const canUndo = pointerRef.current > 0;
  const canRedo = pointerRef.current < historyRef.current.length - 1;

  const reset = useCallback(() => {
    pointerRef.current = 0;
    historyRef.current = [initialValue];
    setState(initialValue);
  }, [initialValue]);

  useEffect(() => {
    historyRef.current = [initialValue];
    pointerRef.current = 0;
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
