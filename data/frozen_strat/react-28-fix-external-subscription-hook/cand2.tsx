import { useEffect, useState, useSyncExternalStore } from "react";

export type Store<T> = {
  subscribe: (callback: () => void) => () => void;
  getSnapshot: () => T;
};

function useSubscription(store: Store<unknown>, setSnapshot: React.Dispatch<React.SetStateAction<unknown>>) {
  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      setSnapshot(store.getSnapshot());
    });
    return unsubscribe;
  }, [store, setSnapshot]);
}

export function useExternalSnapshot<T>(store: Store<T>): T {
  const [snapshot, setSnapshot] = useState<T>(() => store.getSnapshot());

  useSubscription(store, setSnapshot);

  return snapshot;
}
