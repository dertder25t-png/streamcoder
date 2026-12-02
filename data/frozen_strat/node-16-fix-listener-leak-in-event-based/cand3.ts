import type { EventEmitter } from "node:events";

export function waitForEventWithTimeout(emitter: EventEmitter, eventName: string, timeoutMs: number): Promise<unknown> {
  if (typeof eventName !== 'string' || typeof timeoutMs !== 'number' || timeoutMs < 0) {
    throw new Error('Invalid arguments');
  }

  return new Promise<unknown>((resolve, reject) => {
    const handleTimeout = () => {
      emitter.off(eventName, handleEvent);
      emitter.off('error', handleError);
      reject(new Error('timeout'));
    };

    const handleEvent = (payload: unknown) => {
      emitter.off(eventName, handleEvent);
      emitter.off('error', handleError);
      resolve(payload);
    };

    const handleError = (error: unknown) => {
      emitter.off(eventName, handleEvent);
      emitter.off('error', handleError);
      if (error instanceof Error) {
        reject(error);
      } else {
        reject(new Error('An unknown error occurred'));
      }
    };

    emitter.once(eventName, handleEvent);
    emitter.once('error', handleError);
    setTimeout(handleTimeout, timeoutMs);
  });
}
