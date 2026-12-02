import { useEffect, useRef } from 'react';

export function useDebouncedCallback<T extends (...args: any[]) => void>(callback: T, delayMs: number): T {
  if (typeof callback !== 'function') {
    throw new Error('useDebouncedCallback: callback must be a function');
  }
  if (typeof delayMs !== 'number' || delayMs < 0) {
    throw new Error('useDebouncedCallback: delayMs must be a non-negative number');
  }

  const callbackRef = useRef<T>(callback);
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const debouncedCallback = useRef<T | null>(null);
  if (!debouncedCallback.current) {
    debouncedCallback.current = ((...args: Parameters<T>) => {
      const func = callbackRef.current;
      if (func) {
        const timeoutId = setTimeout(() => func(...args), delayMs);
        return () => clearTimeout(timeoutId);
      }
    }) as T;
  }

  useEffect(() => {
    return () => {
      if (debouncedCallback.current) {
        const cleanup = debouncedCallback.current();
        if (cleanup) {
          cleanup();
        }
      }
    };
  }, []);

  return debouncedCallback.current!;
}
