import { EventEmitter } from "node:events";

export function waitForEventWithTimeout(emitter: EventEmitter, eventName: string, timeoutMs: number): Promise<unknown> {
  return new Promise<unknown>((resolve, reject) => {
    let timeoutId: NodeJS.Timeout | null = null;
    let errorOccurred = false;

    const handleEvent = (payload: unknown) => {
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
        emitter.off(eventName, handleEvent);
        emitter.off("error", handleError);
        resolve(payload);
      }
    };

    const handleError = (err: Error) => {
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
        emitter.off(eventName, handleEvent);
        emitter.off("error", handleError);
        reject(err);
      }
    };

    timeoutId = setTimeout(() => {
      if (!errorOccurred) {
        emitter.off(eventName, handleEvent);
        emitter.off("error", handleError);
        reject(new Error("timeout"));
      }
    }, timeoutMs);

    emitter.once(eventName, handleEvent);
    emitter.once("error", (err: Error) => {
      errorOccurred = true;
      handleError(err);
    });
  });
}
