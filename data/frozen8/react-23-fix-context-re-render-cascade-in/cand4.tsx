import { createContext, useContext, useState, type ReactNode, useCallback } from "react";

type Store = {
  userName: string;
  unreadCount: number;
  incrementUnread: () => void;
  setUserName: (name: string) => void;
};

const StoreContext = createContext<Store | null>(null);

export function SplitStoreProvider({
  children,
  initialUserName = "",
  initialUnreadCount = 0,
}: {
  children: ReactNode;
  initialUserName?: string;
  initialUnreadCount?: number;
}) {
  const [userName, setUserName] = useState(initialUserName);
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);

  const value: Store = {
    userName,
    unreadCount,
    incrementUnread: useCallback(() => setUnreadCount((c) => c + 1), []),
    setUserName: useCallback((name: string) => setUserName(name), []),
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("Store hooks must be used inside <SplitStoreProvider>");
  return ctx;
}

export function useUserName(): string {
  return useStore().userName;
}

export function useUnreadCount(): number {
  const store = useStore();
  return store.unreadCount;
}

export function useStoreActions(): { incrementUnread: () => void; setUserName: (name: string) => void } {
  const store = useStore();
  return { incrementUnread: store.incrementUnread, setUserName: store.setUserName };
}
