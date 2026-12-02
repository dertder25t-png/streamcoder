import type { EventEmitter } from "node:events";

export function waitForEventWithTimeout(emitter: EventEmitter, eventName: string, timeoutMs: number): Promise<unknown> {
  return new Promise<unknown>((resolve, reject) => {
    const eventHandler = (data: unknown) => {
      clearTimeout(timeoutTimer);
      emitter.removeListener(eventName, eventHandler);
      emitter.removeListener("error", errorHandler);
      resolve(data);
    };

    const errorHandler = (error: unknown) => {
      clearTimeout(timeoutTimer);
      emitter.removeListener(eventName, eventHandler);
      emitter.removeListener("error", errorHandler);
      if (error instanceof Error) {
        reject(error);
      } else {
        reject(new Error("Unknown error"));
      }
    };

    const timeoutTimer = setTimeout(() => {
      emitter.removeListener(eventName, eventHandler);
      emitter.removeListener("error", errorHandler);
      reject(new Error("timeout"));
    }, timeoutMs);

    emitter.once(eventName, eventHandler);
    emitter.once("error", errorHandler);
  });
}
