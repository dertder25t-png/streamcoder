import { useEffect, useRef, useCallback } from 'react';

export function useDebouncedCallback<T extends (...args: any[]) => void>(callback: T, delayMs: number): T {
  const callbackRef = useRef<T>(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const debouncedCallback = useCallback((...args: Parameters<T>) => {
    const handler = () => {
      callbackRef.current(...args);
    };

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    const timeoutRef = useRef<NodeJS.Timeout>();
    timeoutRef.current = setTimeout(handler, delayMs);
  }, [delayMs]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return debouncedCallback as T;
}
