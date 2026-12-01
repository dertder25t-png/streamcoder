import type { EventEmitter } from "node:events";

export function waitForEventWithTimeout(emitter: EventEmitter, eventName: string, timeoutMs: number): Promise<unknown> {
  return new Promise<unknown>((resolve, reject) => {
    let timeoutId: NodeJS.Timeout | null = null;
    let eventListener: (data: unknown) => void;
    let errorListener: (error: Error) => void;

    errorListener = (error) => {
      emitter.removeListener(eventName, eventListener);
      emitter.removeListener("error", errorListener);
      reject(error);
    };

    eventListener = (data) => {
      emitter.removeListener(eventName, eventListener);
      emitter.removeListener("error", errorListener);
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      resolve(data);
    };

    emitter.once("error", errorListener);
    emitter.once(eventName, eventListener);

    timeoutId = setTimeout(() => {
      emitter.removeListener(eventName, eventListener);
      emitter.removeListener("error", errorListener);
      reject(new Error("timeout"));
    }, timeoutMs);
  });
}
