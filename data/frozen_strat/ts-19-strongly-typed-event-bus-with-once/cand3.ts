type Listener<T> = T extends void ? () => void : (data: T) => void;

interface TypedBus<Events extends Record<string, unknown>> {
  on<K extends keyof Events>(event: K, listener: Listener<Events[K]>): () => void;
  once<K extends keyof Events>(event: K, listener: Listener<Events[K]>): () => void;
  off<K extends keyof Events>(event: K, listener: Listener<Events[K]>): void;
  emit<K extends keyof Events>(event: K, data?: Events[K]): void;
}

function createTypedBus<Events extends Record<string, unknown>>(): TypedBus<Events> {
  const listeners = new Map<keyof Events, Set<Listener<Events[keyof Events]>>>();

  const on: TypedBus<Events>['on'] = (event, listener) => {
    if (!listeners.has(event)) {
      listeners.set(event, new Set());
    }
    const listenerSet = listeners.get(event)!;
    listenerSet.add(listener);
    return () => {
      listenerSet.delete(listener);
      if (listenerSet.size === 0) {
        listeners.delete(event);
      }
    };
  };

  const once: TypedBus<Events>['once'] = (event, listener) => {
    const unsubscribe = on(event, (data) => {
      unsubscribe();
      listener(data);
    });
    return unsubscribe;
  };

  const off: TypedBus<Events>['off'] = (event, listener) => {
    const listenerSet = listeners.get(event);
    if (listenerSet) {
      listenerSet.delete(listener);
      if (listenerSet.size === 0) {
        listeners.delete(event);
      }
    }
  };

  const emit: TypedBus<Events>['emit'] = (event, data) => {
    const listenerSet = listeners.get(event);
    if (listenerSet) {
      listenerSet.forEach(listener => {
        if (data !== undefined) {
          (listener as (data: Events[keyof Events]) => void)(data);
        } else {
          (listener as () => void)();
        }
      });
    }
  };

  return { on, once, off, emit };
}
