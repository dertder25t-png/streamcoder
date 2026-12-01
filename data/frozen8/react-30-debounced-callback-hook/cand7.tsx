import { useEffect, useRef } from 'react';

export function useDebouncedCallback<T extends (...args: any[]) => void>(callback: T, delayMs: number): T {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const latestCallbackRef = useRef<T>(callback);

  useEffect(() => {
    latestCallbackRef.current = callback;
  }, [callback]);

  const debouncedCallback = useRef<T>((...args: Parameters<T>) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      latestCallbackRef.current(...args);
    }, delayMs);
  }).current as T;

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return debouncedCallback;
}
