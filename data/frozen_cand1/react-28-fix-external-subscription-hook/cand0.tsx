import { useEffect, useState, useSyncExternalStore } from "react";

export type Store<T> = {
  subscribe: (callback: () => void) => () => void;
  getSnapshot: () => T;
};

// Trickiest edge cases:
// 1. Store identity changes between renders.
// 2. React StrictMode double-invocation causing multiple subscriptions.
// 3. Synchronous updates between render and effect.
// 4. Cleanup when component unmounts.

export function useExternalSnapshot<T>(store: Store<T>): T {
  const [snapshot, setSnapshot] = useState<T>(() => store.getSnapshot());

  useEffect(() => {
    const unsubscribe = store.subscribe(() => setSnapshot(store.getSnapshot()));
    return () => unsubscribe();
  }, [store]);

  return useSyncExternalStore(store.subscribe, store.getSnapshot, () => snapshot);
}
