type Listener<T> = T extends void ? () => void : (payload: T) => void;

class TypedBus<Events extends Record<string, unknown>> {
  private listeners: { [K in keyof Events]?: Listener<Events[K]>[] } = {};

  on<K extends keyof Events>(event: K, listener: Listener<Events[K]>): () => void {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event]!.push(listener);
    return () => {
      this.off(event, listener);
    };
  }

  once<K extends keyof Events>(event: K, listener: Listener<Events[K]>): () => void {
    const unsubscribe = this.on(event, (payload) => {
      listener(payload);
      unsubscribe();
    });
    return unsubscribe;
  }

  off<K extends keyof Events>(event: K, listener: Listener<Events[K]>): void {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event]!.filter((l) => l !== listener);
    }
  }

  emit<K extends keyof Events>(event: K, payload?: Events[K]): void {
    const listeners = this.listeners[event];
    if (listeners) {
      listeners.forEach((listener) => {
        if (payload !== undefined) {
          (listener as (payload: Events[K]) => void)(payload);
        } else {
          (listener as () => void)();
        }
      });
    }
  }
}

export { TypedBus };
