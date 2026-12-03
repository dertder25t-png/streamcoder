import { useEffect, useState, useSyncExternalStore } from "react";

export type Store<T> = {
  subscribe: (callback: () => void) => () => void;
  getSnapshot: () => T;
};

export function useExternalSnapshot<T>(store: Store<T>): T {
  const [snapshot, setSnapshot] = useState<T>(() => store.getSnapshot());

  useEffect(() => {
    return useSyncExternalStore(store.subscribe, store.getSnapshot);
  }, [store]);

  return snapshot;
}
