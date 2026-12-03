import { useEffect, useRef } from 'react';

// Tricky edge cases:
// - What if the delay is 0? Should it fire immediately?
// - What if the callback is changed rapidly? Should it always use the latest callback?
// - What if the component unmounts before the timeout fires? Should it clear the timeout?

export function useDebouncedCallback<T extends (...args: any[]) => void>(callback: T, delayMs: number): T {
  const callbackRef = useRef<T>(callback);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const debouncedCallback: T = useRef(() => {
    const args = arguments;
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      callbackRef.current(...args);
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
