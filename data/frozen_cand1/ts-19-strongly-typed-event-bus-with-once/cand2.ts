// Tricky edge cases:
// 1. Handling events with void payloads and events with payloads.
// 2. Ensuring that listeners added or removed during emit are not affected.
// 3. Making unsubscribe functions idempotent.
// 4. Type-checking for payload events but allowing no payload for void events.

import { EventEmitter } from 'events';

type Listener<T> = (payload?: T) => void;

function createTypedBus<Events extends Record<string, unknown>>() {
  const emitter = new EventEmitter();

  function on<E extends keyof Events>(event: E, listener: Listener<Events[E]>): () => void {
    const id = emitter.on(event, listener) as unknown as number;
    return () => emitter.off(event, listener);
  }

  function once<E extends keyof Events>(event: E, listener: Listener<Events[E]>): () => void {
    const id = emitter.once(event, listener) as unknown as number;
    return () => emitter.off(event, listener);
  }

  function off<E extends keyof Events>(event: E, listener: Listener<Events[E]>): void {
    emitter.off(event, listener);
  }

  function emit<E extends keyof Events>(event: E, payload?: Events[E]): void {
    emitter.emit(event, payload);
  }

  return {
    on,
    once,
    off,
    emit,
  };
}

export { createTypedBus };
