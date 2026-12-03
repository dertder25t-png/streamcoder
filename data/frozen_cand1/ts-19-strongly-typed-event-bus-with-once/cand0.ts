// Trickiest edge cases:
// - Handling void events with one argument
// - Ensuring listeners are not disrupted during emit
// - Idempotent unsubscribe functions
// - Correct type checking for payload events

// Boundary inputs:
// - Empty event object
// - Void event with payload
// - Payload event with correct payload
// - Payload event with incorrect payload

// Cleanup requirements:
// - Ensure all listeners are removed when the bus is destroyed
// - Ensure unsubscribe functions do not affect other listeners

export function createTypedBus<Events extends Record<string, unknown>>() {
  const listeners = new Map<string, Array<(payload: unknown) => void>>();

  function on<Event extends keyof Events>(event: Event, listener: (payload: Events[Event]) => void): () => void {
    if (!listeners.has(event)) {
      listeners.set(event, []);
    }
    const eventListeners = listeners.get(event)!;
    eventListeners.push(listener);

    return () => {
      const index = eventListeners.indexOf(listener);
      if (index !== -1) {
        eventListeners.splice(index, 1);
      }
    };
  }

  function once<Event extends keyof Events>(event: Event, listener: (payload: Events[Event]) => void): () => void {
    const unsubscribe = on(event, (payload) => {
      listener(payload);
      unsubscribe();
    });
    return unsubscribe;
  }

  function emit<Event extends keyof Events>(event: Event, payload?: Events[Event]): void {
    const eventListeners = listeners.get(event);
    if (eventListeners) {
      const snapshot = [...eventListeners];
      snapshot.forEach(listener => {
        if (event in Events) {
          listener(payload as Events[Event]);
        } else {
          listener(undefined);
        }
      });
    }
  }

  return {
    on,
    once,
    off: (event: keyof Events, listener: (payload: unknown) => void) => {
      const eventListeners = listeners.get(event);
      if (eventListeners) {
        const index = eventListeners.indexOf(listener);
        if (index !== -1) {
          eventListeners.splice(index, 1);
        }
      }
    },
    emit,
  };
}
