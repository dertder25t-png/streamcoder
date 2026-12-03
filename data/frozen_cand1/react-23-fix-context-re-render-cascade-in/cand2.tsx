import { createContext, useContext, useState, type ReactNode, useRef } from "react";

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
  const userNameListeners = useRef<Set<() => void>>(new Set());
  const unreadCountListeners = useRef<Set<() => void>>(new Set());

  const value: Store = {
    userName,
    unreadCount,
    incrementUnread: () => {
      setUnreadCount((c) => {
        unreadCountListeners.current.forEach(listener => listener());
        return c + 1;
      });
    },
    setUserName: (name: string) => {
      setUserName(name);
      userNameListeners.current.forEach(listener => listener());
    },
  };

  return (
    <StoreContext.Provider value={value}>
      {children}
    </StoreContext.Provider>
  );
}

function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("Store hooks must be used inside <SplitStoreProvider>");
  return ctx;
}

export function useUserName(): string {
  const ctx = useStore();
  const [userName, setUserName] = useState(ctx.userName);
  useEffect(() => {
    const listener = () => setUserName(ctx.userName);
    userNameListeners.current.add(listener);
    return () => userNameListeners.current.delete(listener);
  }, [ctx]);
  return userName;
}

export function useUnreadCount(): number {
  const ctx = useStore();
  const [unreadCount, setUnreadCount] = useState(ctx.unreadCount);
  useEffect(() => {
    const listener = () => setUnreadCount(ctx.unreadCount);
    unreadCountListeners.current.add(listener);
    return () => unreadCountListeners.current.delete(listener);
  }, [ctx]);
  return unreadCount;
}

export function useStoreActions(): { incrementUnread: () => void; setUserName: (name: string) => void } {
  const { incrementUnread, setUserName } = useStore();
  return { incrementUnread, setUserName };
}
