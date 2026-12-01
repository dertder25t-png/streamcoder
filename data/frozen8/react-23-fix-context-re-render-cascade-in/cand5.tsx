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
  const userNameListeners = useRef<{ [key: string]: () => void }>({});
  const unreadCountListeners = useRef<{ [key: string]: () => void }>({});

  const incrementUnread = () => {
    setUnreadCount((c) => c + 1);
    Object.values(unreadCountListeners.current).forEach((listener) => listener());
  };

  const setUserNameValue = (name: string) => {
    setUserName(name);
    Object.values(userNameListeners.current).forEach((listener) => listener());
  };

  const value: Store = {
    userName,
    unreadCount,
    incrementUnread,
    setUserName: setUserNameValue,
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
  const store = useStore();
  const [userName, setUserName] = useState(store.userName);

  useRef(() => {
    const listener = () => setUserName(store.userName);
    store.setUserName = setUserNameValue;
    userNameListeners.current[Date.now().toString()] = listener;
    return () => {
      delete userNameListeners.current[Date.now().toString()];
    };
  }).current;

  return userName;
}

export function useUnreadCount(): number {
  const store = useStore();
  const [unreadCount, setUnreadCount] = useState(store.unreadCount);

  useRef(() => {
    const listener = () => setUnreadCount(store.unreadCount);
    store.incrementUnread = incrementUnread;
    unreadCountListeners.current[Date.now().toString()] = listener;
    return () => {
      delete unreadCountListeners.current[Date.now().toString()];
    };
  }).current;

  return unreadCount;
}

export function useStoreActions(): { incrementUnread: () => void; setUserName: (name: string) => void } {
  const { incrementUnread, setUserName } = useStore();
  return { incrementUnread, setUserName };
}
