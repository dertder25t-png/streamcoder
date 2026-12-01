import { createContext, useContext, useState, type ReactNode, useMemo } from "react";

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

  const value: Store = useMemo(() => ({
    userName,
    unreadCount,
    incrementUnread: () => setUnreadCount((c) => c + 1),
    setUserName: (name: string) => setUserName(name),
  }), [userName, unreadCount]);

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
  return useStore().unreadCount;
}

export function useStoreActions(): { incrementUnread: () => void; setUserName: (name: string) => void } {
  const { incrementUnread, setUserName } = useStore();
  return { incrementUnread, setUserName };
}
