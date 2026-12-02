import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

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
    incrementUnread: () => setUnreadCount((c) => c + 1),
    setUserName: (name: string) => setUserName(name),
  };

  useEffect(() => {
    // Cleanup function to handle the case where a component is unmounted and re-mounted
    return () => {
      // No specific cleanup needed for this simple state
    };
  }, []);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("Store hooks must be used inside <SplitStoreProvider>");
  return ctx;
}

export function useUserName(): string {
  const [, forceUpdate] = useState({});
  const store = useStore();

  useEffect(() => {
    // This effect will run whenever the store's userName changes
    forceUpdate({});
  }, [store.userName]);

  return store.userName;
}

export function useUnreadCount(): number {
  const [, forceUpdate] = useState({});
  const store = useStore();

  useEffect(() => {
    // This effect will run whenever the store's unreadCount changes
    forceUpdate({});
  }, [store.unreadCount]);

  return store.unreadCount;
}

export function useStoreActions(): { incrementUnread: () => void; setUserName: (name: string) => void } {
  const store = useStore();
  return { incrementUnread: store.incrementUnread, setUserName: store.setUserName };
}
