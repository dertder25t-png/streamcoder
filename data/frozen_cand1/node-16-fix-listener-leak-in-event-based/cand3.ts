import type { EventEmitter } from "node:events";

// Edge cases and boundary inputs:
// - If the event fires before the timeout, the timer should be cleared and the event listener removed.
// - If the timeout elapses, both the event listener and the error listener should be removed.
// - If an "error" event is emitted before the event listener, the Promise should reject immediately with the error, and all listeners should be removed.
// - If the EventEmitter is destroyed before the Promise is resolved or rejected, the Promise should be rejected with an error indicating that the EventEmitter was destroyed.

export function waitForEventWithTimeout(emitter: EventEmitter, eventName: string, timeoutMs: number): Promise<unknown> {
  return new Promise<unknown>((resolve, reject) => {
    let timeoutId: NodeJS.Timeout | null = null;
    let errorHandled = false;

    // Set up the timeout
    timeoutId = setTimeout(() => {
      reject(new Error("timeout"));
      removeAllListeners();
    }, timeoutMs);

    // Handle the event
    const eventHandler = (payload: unknown) => {
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
        removeAllListeners();
        resolve(payload);
      }
    };

    // Handle the error
    const errorHandler = (error: unknown) => {
      if (errorHandled) return;
      errorHandled = true;
      if (error instanceof Error) {
        reject(error);
      } else {
        reject(new Error("unknown error"));
      }
      removeAllListeners();
    };

    // Attach listeners
    emitter.on(eventName, eventHandler);
    emitter.on("error", errorHandler);

    // Clean up listeners
    const removeAllListeners = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      emitter.removeListener(eventName, eventHandler);
      emitter.removeListener("error", errorHandler);
    };
  });
}
