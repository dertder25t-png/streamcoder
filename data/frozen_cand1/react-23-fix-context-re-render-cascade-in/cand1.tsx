import { createContext, useContext, useState, type ReactNode, useRef, useLayoutEffect } from "react";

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

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("Store hooks must be used inside <SplitStoreProvider>");
  return ctx;
}

export function useUserName(): string {
  const store = useStore();
  const { userName } = store;
  const ref = useRef<string>(userName);

  useLayoutEffect(() => {
    ref.current = userName;
  }, [userName]);

  return ref.current;
}

export function useUnreadCount(): number {
  const store = useStore();
  const { unreadCount } = store;
  const ref = useRef<number>(unreadCount);

  useLayoutEffect(() => {
    ref.current = unreadCount;
  }, [unreadCount]);

  return ref.current;
}

export function useStoreActions(): { incrementUnread: () => void; setUserName: (name: string) => void } {
  const { incrementUnread, setUserName } = useStore();
  const ref = useRef<{ incrementUnread: () => void; setUserName: (name: string) => void }>({ incrementUnread, setUserName });

  useLayoutEffect(() => {
    ref.current = { incrementUnread, setUserName };
  }, [incrementUnread, setUserName]);

  return ref.current;
}
