import { useEffect, useState, useSyncExternalStore } from "react";

export type Store<T> = {
  subscribe: (callback: () => void) => () => void;
  getSnapshot: () => T;
};

export function useExternalSnapshot<T>(store: Store<T>): T {
  const [snapshot, setSnapshot] = useState<T>(() => store.getSnapshot());

  useEffect(() => {
    // Re-subscribe when the store changes
    const unsubscribe = store.subscribe(() => setSnapshot(store.getSnapshot()));
    return () => {
      // Cleanup subscription when the component unmounts
      unsubscribe();
    };
  }, [store]);

  // Use useSyncExternalStore to handle synchronous updates
  const syncSnapshot = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot
  );

  return syncSnapshot;
}
