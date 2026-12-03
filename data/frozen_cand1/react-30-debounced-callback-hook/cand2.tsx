import { useEffect, useRef } from 'react';

// Trickiest edge cases:
// - What if the delay is 0? Should it fire immediately or wait for one cycle?
// - What if the callback is changed before the previous debounced call has fired?
// - How do we ensure that timers are cleared when the component unmounts?

export function useDebouncedCallback<T extends (...args: any[]) => void>(callback: T, delayMs: number): T {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, []);

  const debouncedCallback = useRef<T>(() => {
    // This inner function will be returned as the debounced version of the callback
    return (...args: Parameters<T>) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        callbackRef.current(...args);
      }, delayMs);
    };
  }).current;

  return debouncedCallback;
}
