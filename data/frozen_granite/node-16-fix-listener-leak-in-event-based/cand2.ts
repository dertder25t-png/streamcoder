import type { EventEmitter } from "node:events";

export function waitForEventWithTimeout(emitter: EventEmitter, eventName: string, timeoutMs: number): Promise<unknown> {
  return new Promise<unknown>((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      // Timeout: clean up and reject
      emitter.off("error", handleError);
      emitter.off(eventName, handleEvent);
      reject(new Error("timeout"));
    }, timeoutMs);

    const handleEvent = (event: unknown) => {
      clearTimeout(timeoutId);
      emitter.off("error", handleError);
      emitter.off(eventName, handleEvent);
      resolve(event);
    };

    const handleError = (error: unknown) => {
      clearTimeout(timeoutId);
      emitter.off(eventName, handleEvent);
      emitter.off("error", handleError);
      reject(error);
    };

    emitter.once("error", handleError);
    emitter.once(eventName, handleEvent);
  });
}
