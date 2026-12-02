import type { EventEmitter } from "node:events";

export function waitForEventWithTimeout(emitter: EventEmitter, eventName: string, timeoutMs: number): Promise<unknown> {
  // Helper to clean up all listeners attached by this call
  const cleanup = (): void => {
    emitter.removeAllListeners(eventName);
    emitter.removeAllListeners("error");
  };

  const timeoutId = setTimeout(() => {
    cleanup();
    reject(new Error("timeout"));
  }, timeoutMs);

  // Immediately handle an "error" event if it occurs before the target event
  const errorListener = (event: string, err: unknown): void => {
    if (event === "error") {
      cleanup();
      reject(err as Error);
    }
  };
  emitter.on("error", errorListener);

  // Listen for the target event; resolve with the payload and clean up
  const targetListener = (payload: unknown): void => {
    clearTimeout(timeoutId);
    cleanup();
    resolve(payload);
  };
  emitter.once(eventName, targetListener);

  return new Promise<unknown>((resolve, reject) => {
    // The promise callbacks are already referenced in listeners above,
    // so we do not call resolve/reject again here.
  });
}
