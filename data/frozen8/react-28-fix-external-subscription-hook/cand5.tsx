import { useEffect, useState } from "react";

export type Store<T> = {
  subscribe: (callback: () => void) => () => void;
  getSnapshot: () => T;
};

export function useExternalSnapshot<T>(store: Store<T>): T {
  const [snapshot, setSnapshot] = useState<T>(() => store.getSnapshot());

  useEffect(() => {
    let mounted = true;
    const unsubscribe = store.subscribe(() => {
      if (mounted) {
        setSnapshot(store.getSnapshot());
      }
    });
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [store]);

  return snapshot;
}
