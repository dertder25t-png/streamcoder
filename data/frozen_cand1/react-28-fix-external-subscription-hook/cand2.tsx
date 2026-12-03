import { useEffect, useState, useSyncExternalStore } from "react";

export type Store<T> = {
  subscribe: (callback: () => void) => () => void;
  getSnapshot: () => T;
};

export function useExternalSnapshot<T>(store: Store<T>): T {
  // Edge case: store identity changing
  // Boundary input: store is undefined or null
  // Cleanup requirement: unsubscribe from previous store on unmount and store change

  const [snapshot, setSnapshot] = useState<T>(() => store.getSnapshot());

  const subscribe = useSyncExternalStore(store.subscribe, store.getSnapshot);

  useEffect(() => {
    return subscribe(() => setSnapshot(store.getSnapshot()));
  }, [store]);

  return snapshot;
}
