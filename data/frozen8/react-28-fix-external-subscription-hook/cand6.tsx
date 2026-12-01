import React, { useEffect, useSyncExternalStore } from 'react';

export type Store<T> = {
  subscribe: (callback: () => void) => () => void;
  getSnapshot: () => T;
};

function subscribeStore<T>(store: Store<T>, callback: () => void): () => void {
  return store.subscribe(callback);
}

function getStoreSnapshot<T>(store: Store<T>): T {
  return store.getSnapshot();
}

export function useExternalSnapshot<T>(store: Store<T>): T {
  const snapshot = useSyncExternalStore(
    subscribeStore.bind(null, store),
    () => getStoreSnapshot(store),
    () => getStoreSnapshot(store)
  );

  useEffect(() => {
    return subscribeStore(store, () => {});
  }, [store]);

  return snapshot;
}
