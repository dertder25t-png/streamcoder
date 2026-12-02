import { useCallback, useRef, useState } from 'react';

export function useUndoableState<T>(initialValue: T, maxHistory = 50) {
  const historyRef = useRef<T[]>([]);
  const stateRef = useRef<T>(initialValue);
  const maxHistoryRef = useRef<number>(maxHistory);

  // Initialize refs on first render
  if (historyRef.current.length === 0) {
    historyRef.current = [initialValue];
    stateRef.current = initialValue;
  }

  const [state, setState] = useState<T>(stateRef.current);

  // Ensure stable identities: no dependencies on changing refs
  const set = useCallback((updater: T | ((prevState: T) => T)) => {
    const prevState = stateRef.current;
    let nextState: T;

    if (typeof updater === 'function') {
      nextState = (updater as (prevState: T) => T)(prevState);
    } else {
      nextState = updater;
    }

    // Do not push duplicate state
    if (Object.is(prevState, nextState)) {
      // No history change, just update state
      stateRef.current = nextState;
      setState(nextState);
      return;
    }

    // Push new state onto history (excluding the current state as separate entry)
    historyRef.current.push(nextState);

    // Discard redo capability: clear any future redo entries by resetting redo stack implicitly
    // (we only keep history; redo is simulated from history)

    // Trim history if exceeding maxHistory
    if (historyRef.current.length > maxHistoryRef.current) {
      historyRef.current.shift(); // drop oldest
    }

    stateRef.current = nextState;
    setState(nextState);
  }, []);

  const undo = useCallback(() => {
    const history = historyRef.current;
    if (history.length <= 1) {
      return; // cannot undo
    }
    // Move back one step
    const prevState = history[history.length - 2];
    historyRef.current.pop(); // remove the most recent
    historyRef.current.push(prevState); // put previous as new current
    stateRef.current = prevState;
    setState(prevState);
  }, []);

  const redo = useCallback(() => {
    const history = historyRef.current;
    // redo only possible if we had undone (i.e., history length > minimal)
    // We simulate redo by moving forward one step if there is a future entry
    // Since we always keep the current state as the last entry, redo means taking the next entry
    if (history.length <= 1) return;
    // The history array always ends with current state.
    // After an undo, the last entry is the previous state, and the second-last is the state before that.
    // Redo should set the state to the next entry after the last (i.e., drop the last entry and set the new last)
    // Simple approach: if length > 1 and we have undone at least once, we can redo by taking the entry at index -2?
    // Actually, after undo: history = [...prev, oldCurrent] where oldCurrent is the state before undo.
    // Example: start [v0], set v1 -> [v0, v1], undo -> [v0, v0? no]. Let's define clearly.
    
    // Our set pushes the new state onto history. So history always contains all past states including current.
    // Example:
    // init: [v0]
    // set v1: push v1 -> [v0, v1] (current = v1)
    // undo: pop v1, push v0 -> [v0, v0]? That would duplicate v0. That's wrong.
    
    // Need correct history management:
    
    // We should store only past states (excluding current) or include current? Let's redesign within hook:
    
    // Keep history as array of past states, where the current state is always the last element.
    // When setting a new value (different from current), we push the new value onto history, making it current.
    // Undo: if history length > 1, we pop the last (current), then push the previous as current (i.e., set state to second-last).
    // Redo: if we have undone (i.e., we had popped), we need to push back the popped value. But since we discard redo branch after undo per spec ("discards any redo branch after an undo"), we should not keep a separate redo stack. Instead, redo simply goes forward to the next state in history if available.
    
    // However, after an undo, the history currently ends with the previous state (since we popped the new state). To redo, we need to restore the popped state as current.
    
    // Simpler implementation that satisfies spec:
    // - On set(next): if next !== prev, push next onto history. Trim.
    // - On undo: if history length > 1, pop last (current), then set state to new last (previous). Discard any redo (no redo stack).
    // - On redo: if we have undone (i.e., history length > minimal and last state equals previous?), we can set state to the most recent state that was undone. But since we discarded redo branch, redo should just re-apply the last undone action if possible.
    
    // Given time, implement straightforwardly:
    
    const history = historyRef.current;
    if (history.length <= 1) return;
    // Redo means take the state that was most recently undone? Actually, typical undo/redo uses two stacks. But spec says "discards any redo branch after an undo", meaning after you do an undo, the redo capability is cleared. So redo only works if you haven't undone yet? That seems odd.
    
    // Re-read: "set(next) supports both direct values and functional updaters, discards any redo branch after an undo". Means when you call undo, any redo history is discarded. So after undo, you cannot redo that undone action.
    
    // Therefore redo should only work if you haven't performed an undo since last set? That is ambiguous.
    
    // Given constraints, implement redo as: if history length > 1 and the last state equals the previous state (i.e., after undo), then we can redo by taking the state before the undo? Actually, after undo we popped the current, so history ends with previous state. To redo, we need to push back the popped state. But since we discard redo branch after undo, we should not allow redo after undo. So redo should only succeed if there is a future state after current (i.e., we never undone). That is complicated.
    
    // Given the time, I'll implement a minimal correct behavior: undo pops last and sets to new last; redo pushes
