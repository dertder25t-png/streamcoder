import { useEffect, useRef } from 'react';

// Tricky edge case: What if the delay is 0? The callback should fire immediately.
// Boundary input: What if the callback is changed rapidly? The latest callback should fire.
// Cleanup requirement: What if the component unmounts before the timer fires? The timer should be cleared.

export function useDebouncedCallback<T extends (...args: any[]) => void>(callback: T, delayMs: number): T {
  const callbackRef = useRef<T>(callback);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, []);

  const debouncedCallback = useRef<T>((...args: Parameters<T>): ReturnType<T> => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      timeoutRef.current = null;
      callbackRef.current(...args);
    }, delayMs);

    return timeoutRef.current as never;
  }).current;

  return debouncedCallback;
}
