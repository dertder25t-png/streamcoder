import { useState, useEffect, useRef } from 'react';

export function useLocalStorageState<T>(key: string, initialValue: T): [T, (val: T | ((prev: T) => T)) => void] {
  const [state, setState] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch (error) {
      console.error('Error reading localStorage', error);
      return initialValue;
    }
  });

  const isMountedRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === key) {
        try {
          const parsedValue = event.newValue ? (JSON.parse(event.newValue) as T) : initialValue;
          if (isMountedRef.current) {
            setState(parsedValue);
          }
        } catch (error) {
          console.error('Error parsing localStorage value', error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [key, initialValue]);

  const setValue = (value: T | ((prev: T) => T)) => {
    try {
      const valueToStore = typeof value === 'function' ? value(state) : value;
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
      if (isMountedRef.current) {
        setState(valueToStore);
      }
    } catch (error) {
      console.error('Error setting localStorage', error);
    }
  };

  return [state, setValue];
}
