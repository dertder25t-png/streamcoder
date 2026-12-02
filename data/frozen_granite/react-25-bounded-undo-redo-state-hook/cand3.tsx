import { useCallback, useRef } from 'react';

export type UndoableState<T> = {
  state: T;
  set: (next: T | ((prevState: T) => T)) => void;
  undo: () => boolean;
  redo: () => boolean;
  canUndo: boolean;
  canRedo: boolean;
  reset: () => void;
};

export function useUndoableState<T>(initialValue: T, maxHistory = 50) {
  const historyRef = useRef<Array<{ state: T; parent?: T }>>([]);
  const currentStateRef = useRef<T>(initialValue);
  const redoHistoryRef = useRef<Array<{ state: T }>>([]);

  // Initialize
  const init = useCallback(() => {
    currentStateRef.current = initialValue;
    historyRef.current = [{ state: initialValue }];
    redoHistoryRef.current = [];
  }, [initialValue]);
  init();

  const set = useCallback(
    (next: T | ((prevState: T) => T)) => {
      const prevState = currentStateRef.current;
      let newState: T;

      if (typeof next === 'function') {
        newState = (next as (prevState: T) => T)(prevState);
      } else {
        newState = next;
      }

      // Skip if no change
      if (Object.is(prevState, newState)) {
        // Still ensure redo branch cleared on direct set? spec says discards redo after undo only.
        // No need to modify history/redo.
        return;
      }

      // Discard redo branch because we are setting (not from undo)
      redoHistoryRef.current = [];

      // Add to history if not equal
      historyRef.current.push({ state: newState });

      // Keep within maxHistory: drop oldest if exceed
      if (historyRef.current.length > maxHistory) {
        historyRef.current.shift();
      }

      currentStateRef.current = newState;
    },
    [maxHistory],
  );

  const undo = useCallback(() => {
    if (historyRef.current.length <= 1) return false;

    const last = historyRef.current[historyRef.current.length - 1];
    const prevState = historyRef.current[historyRef.current.length - 2].state;

    // Remove the last entry (current state)
    historyRef.current.pop();

    // Push the previous state as a snapshot (without parent)
    historyRef.current.push({ state: prevState });

    currentStateRef.current = prevState;

    // Clear redo because undo creates new branch
    redoHistoryRef.current = [];

    return true;
  }, []);

  const redo = useCallback(() => {
    if (redoHistoryRef.current.length === 0) return false;

    const redoState = redoHistoryRef.current.shift()!;

    // Push redo state onto history (as a new entry)
    historyRef.current.push({ state: redoState });

    // If history exceeds maxHistory, drop oldest
    if (historyRef.current.length > maxHistory) {
      historyRef.current.shift();
    }

    currentStateRef.current = redoState;

    return true;
  }, []);

  const canUndo = useCallback(
    () => historyRef.current.length > 1,
    [],
  );

  const canRedo = useCallback(
    () => redoHistoryRef.current.length > 0,
    [],
  );

  const reset = useCallback(() => {
    currentStateRef.current = initialValue;
    historyRef.current = [{ state: initialValue }];
    redoHistoryRef.current = [];
  }, [initialValue]);

  const state = currentStateRef.current;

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
