import type { EventEmitter } from "node:events";

export function waitForEventWithTimeout(emitter: EventEmitter, eventName: string, timeoutMs: number): Promise<unknown> {
  return new Promise<unknown>((resolve, reject) => {
    let timeoutId: NodeJS.Timeout | null = null;
    let eventNameListener: ((...args: unknown[]) => void) | null = null;
    let errorListener: ((error: Error) => void) | null = null;

    const clearListeners = () => {
      if (eventNameListener) {
        emitter.removeListener(eventName, eventNameListener);
        eventNameListener = null;
      }
      if (errorListener) {
        emitter.removeListener("error", errorListener);
        errorListener = null;
      }
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
    };

    eventNameListener = (payload: unknown) => {
      clearListeners();
      resolve(payload);
    };

    errorListener = (error: Error) => {
      clearListeners();
      reject(error);
    };

    emitter.once(eventName, eventNameListener);
    emitter.once("error", errorListener);

    timeoutId = setTimeout(() => {
      clearListeners();
      reject(new Error("timeout"));
    }, timeoutMs);
  });
}
