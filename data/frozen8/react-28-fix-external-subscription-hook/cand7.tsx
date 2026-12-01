import { useEffect, useState, useSyncExternalStore } from "react";

export type Store<T> = {
  subscribe: (callback: () => void) => () => void;
  getSnapshot: () => T;
};

export function useExternalSnapshot<T>(store: Store<T>): T {
  const subscribe = (onStoreChange: () => void) => store.subscribe(onStoreChange);
  const getSnapshot = () => store.getSnapshot();

  const snapshot = useSyncExternalStore(subscribe, getSnapshot);

  return snapshot;
}
