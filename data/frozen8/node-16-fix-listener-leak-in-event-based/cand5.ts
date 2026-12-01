import type { EventEmitter } from "node:events";

export function waitForEventWithTimeout(emitter: EventEmitter, eventName: string, timeoutMs: number): Promise<unknown> {
  return new Promise<unknown>((resolve, reject) => {
    let timeoutId: NodeJS.Timeout | null = null;
    let eventNameListener: ((data: unknown) => void) | null = null;
    let errorListener: ((error: Error) => void) | null = null;

    const rejectOnTimeout = () => {
      if (eventNameListener) emitter.removeListener(eventName, eventNameListener);
      if (errorListener) emitter.removeListener("error", errorListener);
      reject(new Error("timeout"));
    };

    timeoutId = setTimeout(rejectOnTimeout, timeoutMs);

    eventNameListener = (data: unknown) => {
      if (timeoutId) clearTimeout(timeoutId);
      if (eventNameListener) emitter.removeListener(eventName, eventNameListener);
      if (errorListener) emitter.removeListener("error", errorListener);
      resolve(data);
    };

    errorListener = (error: Error) => {
      if (timeoutId) clearTimeout(timeoutId);
      if (eventNameListener) emitter.removeListener(eventName, eventNameListener);
      if (errorListener) emitter.removeListener("error", errorListener);
      reject(error);
    };

    emitter.on(eventName, eventNameListener);
    emitter.on("error", errorListener);
  });
}
