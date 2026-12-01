import { useEffect, useState } from "react";

export type Store<T> = {
  subscribe: (callback: () => void) => () => void;
  getSnapshot: () => T;
};

const useSyncExternalStore = (
  subscribe: (onStoreChange: () => void) => () => void,
  getSnapshot: () => unknown
) => {
  const [snapshot, setSnapshot] = useState(() => getSnapshot());

  useEffect(() => {
    const unsubscribe = subscribe(() => {
      const nextSnapshot = getSnapshot();
      setSnapshot(nextSnapshot);
    });

    return () => {
      unsubscribe();
    };
  }, [subscribe, getSnapshot]);

  return snapshot;
};

export function useExternalSnapshot<T>(store: Store<T>): T {
  return useSyncExternalStore(
    store.subscribe,
    store.getSnapshot
  ) as T;
}
