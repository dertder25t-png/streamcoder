import type { EventEmitter } from "node:events";

// Trickiest edge cases:
// 1. The event fires before the timeout, but the "error" event is emitted immediately after.
// 2. The "error" event fires before the event, and then the event fires before the timeout.
// 3. The event fires before the timeout, and then the "error" event fires after the event.
// 4. The timeout fires before the event, and then the "error" event fires.

export function waitForEventWithTimeout(emitter: EventEmitter, eventName: string, timeoutMs: number): Promise<unknown> {
  return new Promise<unknown>((resolve, reject) => {
    let timeoutId: NodeJS.Timeout | null = null;
    let eventListener: ((payload: unknown) => void) | null = null;
    let errorListener: ((error: unknown) => void) | null = null;

    const clearListeners = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      if (eventListener) {
        emitter.removeListener(eventName, eventListener);
        eventListener = null;
      }
      if (errorListener) {
        emitter.removeListener("error", errorListener);
        errorListener = null;
      }
    };

    const handleEvent = (payload: unknown) => {
      clearListeners();
      resolve(payload);
    };

    const handleError = (error: unknown) => {
      clearListeners();
      if (error instanceof Error) {
        reject(error);
      } else {
        reject(new Error("Unknown error"));
      }
    };

    timeoutId = setTimeout(() => {
      clearListeners();
      reject(new Error("timeout"));
    }, timeoutMs);

    eventListener = handleEvent;
    emitter.once(eventName, eventListener);

    errorListener = handleError;
    emitter.once("error", errorListener);
  });
}
