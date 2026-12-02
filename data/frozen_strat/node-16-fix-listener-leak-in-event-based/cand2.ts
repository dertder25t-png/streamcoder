import type { EventEmitter } from "node:events";

export function waitForEventWithTimeout(emitter: EventEmitter, eventName: string, timeoutMs: number): Promise<unknown> {
  return new Promise<unknown>((resolve, reject) => {
    let timeoutId: NodeJS.Timeout | null = null;
    let resolveCalled = false;
    let rejectCalled = false;

    const handleEvent = (data: unknown) => {
      if (!resolveCalled) {
        resolveCalled = true;
        clearTimeout(timeoutId);
        emitter.removeListener("error", handleError);
        emitter.removeListener(eventName, handleEvent);
        resolve(data);
      }
    };

    const handleError = (error: unknown) => {
      if (!rejectCalled) {
        rejectCalled = true;
        clearTimeout(timeoutId);
        emitter.removeListener("error", handleError);
        emitter.removeListener(eventName, handleEvent);
        if (error instanceof Error) {
          reject(error);
        } else {
          reject(new Error("Unhandled error event"));
        }
      }
    };

    timeoutId = setTimeout(() => {
      if (!resolveCalled) {
        rejectCalled = true;
        emitter.removeListener("error", handleError);
        emitter.removeListener(eventName, handleEvent);
        reject(new Error("timeout"));
      }
    }, timeoutMs);

    emitter.once("error", handleError);
    emitter.once(eventName, handleEvent);
  });
}
