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

const userNameListeners = new Set<() => void>();
const unreadCountListeners = new Set<() => void>();

export function useUserName(): string {
  const [userName, setUserName] = useState(useStore().userName);

  const listenerRef = useRef(() => {
    setUserName(useStore().userName);
  });

  listenerRef.current = () => {
    setUserName(useStore().userName);
  };

  useEffect(() => {
    userNameListeners.add(listenerRef.current);
    return () => {
      userNameListeners.delete(listenerRef.current);
    };
  }, []);

  useEffect(() => {
    for (const listener of userNameListeners) {
      listener();
    }
  }, [useStore().userName]);

  return userName;
}

export function useUnreadCount(): number {
  const [unreadCount, setUnreadCount] = useState(useStore().unreadCount);

  const listenerRef = useRef(() => {
    setUnreadCount(useStore().unreadCount);
  });

  listenerRef.current = () => {
    setUnreadCount(useStore().unreadCount);
  };

  useEffect(() => {
    unreadCountListeners.add(listenerRef.current);
    return () => {
      unreadCountListeners.delete(listenerRef.current);
    };
  }, []);

  useEffect(() => {
    for (const listener of unreadCountListeners) {
      listener();
    }
  }, [useStore().unreadCount]);

  return unreadCount;
}

export function useStoreActions(): { incrementUnread: () => void; setUserName: (name: string) => void } {
  const { incrementUnread, setUserName } = useStore();

  useEffect(() => {
    for (const listener of unreadCountListeners) {
      listener();
    }
  }, [incrementUnread]);

  useEffect(() => {
    for (const listener of userNameListeners) {
      listener();
    }
  }, [setUserName]);

  return { incrementUnread, setUserName };
}
