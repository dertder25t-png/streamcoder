import type { EventEmitter } from "node:events";

export function waitForEventWithTimeout(emitter: EventEmitter, eventName: string, timeoutMs: number): Promise<unknown> {
  return new Promise<unknown>((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      // Remove the once listener and any other listeners we added
      emitter.off('error', handleErrorHandler);
      emitter.off(eventName, resolveHandler);
      reject(new Error('timeout'));
    }, timeoutMs);

    // Handler that resolves the promise with the emitted value
    const resolveHandler = (payload: unknown) => {
      emitter.off('error', handleErrorHandler);
      clearTimeout(timeoutId);
      emitter.off(eventName, resolveHandler);
      emitter.off('error', handleErrorHandler); // ensure cleanup
      resolve(payload);
    };

    // Handler that rejects immediately if an error event fires first
    const handleErrorHandler = (error: unknown) => {
      emitter.off(eventName, resolveHandler);
      emitter.off('error', handleErrorHandler);
      // Type-check: attempt to narrow if it's an Error
      if (error instanceof Error) {
        reject(error as Error);
      } else {
        reject(new Error('Unexpected non-Error event emitted as "error"'));
      }
    };

    emitter.on(eventName, resolveHandler);
    emitter.on('error', handleErrorHandler);
  });
}
