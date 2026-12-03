import type { EventEmitter } from "node:events";

// Trickiest edge cases:
// 1. The event fires before the timeout, but an error is emitted after the event.
// 2. The event fires before the timeout, but the emitter is destroyed before the event.
// 3. The timeout elapses before the event, but an error is emitted after the timeout.
// 4. The emitter is destroyed before the event or timeout.

export function waitForEventWithTimeout(emitter: EventEmitter, eventName: string, timeoutMs: number): Promise<unknown> {
  return new Promise<unknown>((resolve, reject) => {
    let timeoutId: NodeJS.Timeout | null = null;
    let eventListener: (payload: unknown) => void | null = null;
    let errorListener: (error: unknown) => void | null = null;

    const handleEvent = (payload: unknown) => {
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
      resolve(payload);
    };

    const handleError = (error: unknown) => {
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
      if (error instanceof Error) {
        reject(error);
      } else {
        reject(new Error("Unknown error"));
      }
    };

    timeoutId = setTimeout(() => {
      if (eventListener) {
        emitter.removeListener(eventName, eventListener);
        eventListener = null;
      }
      if (errorListener) {
        emitter.removeListener("error", errorListener);
        errorListener = null;
      }
      reject(new Error("timeout"));
    }, timeoutMs);

    eventListener = handleEvent;
    errorListener = handleError;

    emitter.once(eventName, eventListener);
    emitter.once("error", errorListener);
  });
}
