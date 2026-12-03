import { useEffect, useState, useSyncExternalStore } from "react";

export type Store<T> = {
  subscribe: (callback: () => void) => () => void;
  getSnapshot: () => T;
};

// Edge cases to consider:
// 1. The store identity changes, and we need to unsubscribe from the old store and subscribe to the new one.
// 2. React StrictMode double-invocation, where we need to ensure only one subscription remains active.
// 3. Synchronous updates between render and effect, where we need to ensure the latest snapshot is used.
// 4. Cleanup on unmount to prevent memory leaks.

export function useExternalSnapshot<T>(store: Store<T>): T {
  const getSnapshot = useSyncExternalStore(store.subscribe, store.getSnapshot);

  useEffect(() => {
    return () => {
      // Cleanup: Ensure the subscription is removed when the component unmounts.
    };
  }, []);

  return getSnapshot;
}
