import { createContext, useContext, useState, type ReactNode, useReducer } from "react";

type StoreState = {
  userName: string;
  unreadCount: number;
};

type StoreAction = 
  | { type: "SET_USERNAME"; payload: string }
  | { type: "INCREMENT_UNREAD" };

const storeReducer = (state: StoreState, action: StoreAction): StoreState => {
  switch (action.type) {
    case "SET_USERNAME":
      return { ...state, userName: action.payload };
    case "INCREMENT_UNREAD":
      return { ...state, unreadCount: state.unreadCount + 1 };
    default:
      throw new Error(`Unhandled action type: ${action.type}`);
  }
};

const StoreContext = createContext<[StoreState, (action: StoreAction) => void] | null>(null);

export function SplitStoreProvider({
  children,
  initialUserName = "",
  initialUnreadCount = 0,
}: {
  children: ReactNode;
  initialUserName?: string;
  initialUnreadCount?: number;
}) {
  const [state, dispatch] = useReducer(storeReducer, { userName: initialUserName, unreadCount: initialUnreadCount });

  const value: [StoreState, (action: StoreAction) => void] = [state, dispatch];

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

function useStore(): [StoreState, (action: StoreAction) => void] {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("Store hooks must be used inside <SplitStoreProvider>");
  return ctx;
}

export function useUserName(): string {
  const [state] = useStore();
  return state.userName;
}

export function useUnreadCount(): number {
  const [state] = useStore();
  return state.unreadCount;
}

export function useStoreActions(): { incrementUnread: () => void; setUserName: (name: string) => void } {
  const [, dispatch] = useStore();
  return {
    incrementUnread: () => dispatch({ type: "INCREMENT_UNREAD" }),
    setUserName: (name: string) => dispatch({ type: "SET_USERNAME", payload: name }),
  };
}
