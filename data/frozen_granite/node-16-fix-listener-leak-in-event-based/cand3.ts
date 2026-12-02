import type { EventEmitter } from "node:events";

export function waitForEventWithTimeout(emitter: EventEmitter, eventName: string, timeoutMs: number): Promise<unknown> {
  let timeoutId: NodeJS.Timeout | undefined;
  let errorCaught: unknown | undefined;

  // Store references to listeners to remove them later
  const listenersToRemove: Array<(() => void)> = [];

  // Helper to clean up all stored listeners
  const cleanup = () => {
    listenersToRemove.forEach(fn => fn());
    listenersToRemove.length = 0;
  };

  // Immediately listen for error to handle early error events
  const errorListener = (event: string, err: unknown) => {
    if (event === "error") {
      cleanup();
      errorCaught = err;
      // Reject immediately with the error
      resolve(errorCaught);
    }
  };
  listenersToRemove.push(() => emitter.removeListener("error", errorListener));
  emitter.once("error", errorListener); // use once to avoid duplicate handling

  // Listen for the desired event
  const eventListener = (payload: unknown) => {
    cleanup();
    resolve(payload);
  };
  listenersToRemove.push(() => emitter.removeListener(eventName, eventListener));
  emitter.once(eventName, eventListener);

  // Set timeout
  timeoutId = setTimeout(() => {
    cleanup();
    reject(new Error("timeout"));
  }, timeoutMs);

  // Return promise with resolve/reject closures
  return new Promise<unknown>((resolve, reject) => {
    // Override cleanup to use these resolve/reject
    const finalCleanup = () => {
      // Already cleaned up listeners
    };

    // If an error was caught before we even start waiting, resolve immediately
    if (errorCaught !== undefined) {
      cleanup();
      resolve(errorCaught);
      return;
    }

    // Normal flow: wait for either event or timeout
    // The cleanup function already removes listeners
  });
}
