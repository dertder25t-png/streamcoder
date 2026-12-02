import { useState, useCallback, useRef } from 'react';

function useUndoableState<T>(initialValue: T, maxHistory = 50) {
  // State
  const [state, setState] = useState<T>(initialValue);
  const [history, setHistory] = useState<T[]>([initialValue]);
  const [canUndo, setCanUndo] = useState<boolean>(false);
  const [canRedo, setCanRedo] = useState<boolean>(false);

  // Stable references
  const historyRef = useRef<T[]>([initialValue]);
  const canUndoRef = useRef<boolean>(false);
  const canRedoRef = useRef<boolean>(false);

  // Update helpers
  const updateState = useCallback(
    (updater: (prevState: T) => T | T, forcePush = false) => {
      const prevState = state;
      const next =
        updater instanceof Function
          ? updater(prevState)
          : updater;

      // Normalize updater input if function
      // (updater receives prevState)

      // If no change, skip history push
      if (!Object.is(prevState, next)) {
        // Push new state
        const newHistory = [...historyRef.current, next];
        // Trim to maxHistory
        if (newHistory.length > maxHistory) {
          newHistory.length = maxHistory;
        }
        setHistory(newHistory);
        historyRef.current = newHistory;

        // Update flags
        setCanUndo(newHistory.length > 1);
        setCanRedo(false);
      } else {
        // No change, flags stay same
        setCanUndo(canUndoRef.current);
        setCanRedo(canRedoRef.current);
      }

      // Apply state change
      setState(next);
    },
    [state]
  );

  const set = useCallback(
    (next: T | ((prevState: T) => T)) => {
      updateState(next, true);
    },
    [updateState]
  );

  const undo = useCallback(() => {
    const history = historyRef.current;
    if (history.length <= 1) return;

    const prevState = history[history.length - 2];
    const next = history[history.length - 2]; // revert to previous

    // Perform undo
    setState(prevState);
    const newHistory = history.slice(0, -1); // drop current
    setHistory(newHistory);
    historyRef.current = newHistory;

    // Update flags
    const newLength = newHistory.length;
    setCanUndo(newLength > 1);
    setCanRedo(true);

    // Also ensure stable refs
    canUndoRef.current = newLength > 1;
    canRedoRef.current = true;
  }, []);

  const redo = useCallback(() => {
    const history = historyRef.current;
    if (canRedoRef.current === false) return;

    const nextState = history[history.length]; // the undone state
    const newHistory = history.slice(0, -1); // drop the reverted state

    setState(nextState);
    setHistory(newHistory);
    historyRef.current = newHistory;

    // Update flags
    const newLength = newHistory.length;
    setCanUndo(newLength > 1);
    setCanRedo(newHistory.length < history.length);
  }, []);

  const reset = useCallback(() => {
    setState(initialValue);
    const resetHistory = [initialValue];
    setHistory(resetHistory);
    historyRef.current = resetHistory;

    setCanUndo(false);
    setCanRedo(false);
    canUndoRef.current = false;
    canRedoRef.current = false;
  }, [initialValue]);

  // Keep refs in sync on initial mount? Not needed because refs persist
  // However ensure initial flags are set correctly
  // Initial flags already set by useState with initialValue
  // But after reset we must update refs accordingly

  // Expose stable outputs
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

// Export exactly as requested (named export)
export { useUndoableState };
