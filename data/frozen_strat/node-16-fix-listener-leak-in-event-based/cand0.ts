import type { EventEmitter } from "node:events";

export function waitForEventWithTimeout(emitter: EventEmitter, eventName: string, timeoutMs: number): Promise<unknown> {
  return new Promise<unknown>((resolve, reject) => {
    let timeoutId: NodeJS.Timeout | null = null;
    let eventNameListener: (payload: unknown) => void | null = null;
    let errorListener: (error: Error) => void | null = null;

    const handleEvent = (payload: unknown) => {
      if (eventNameListener) {
        eventNameListener(payload);
        cleanup();
      }
    };

    const handleError = (error: Error) => {
      if (errorListener) {
        errorListener(error);
        cleanup();
      }
    };

    const cleanup = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      if (eventNameListener) {
        emitter.removeListener(eventName, eventNameListener);
        eventNameListener = null;
      }
      if (errorListener) {
        emitter.removeListener("error", errorListener);
        errorListener = null;
      }
    };

    timeoutId = setTimeout(() => {
      reject(new Error("timeout"));
      cleanup();
    }, timeoutMs);

    eventNameListener = handleEvent;
    errorListener = handleError;

    emitter.once(eventName, eventNameListener);
    emitter.once("error", errorListener);
  });
}
