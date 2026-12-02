import { useState, useEffect } from 'react';

export function useLocalStorageState<T>(key: string, initialValue: T): [T, (val: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const storedValue = localStorage.getItem(key);
      return storedValue ? JSON.parse(storedValue) : initialValue;
    } catch (error) {
      if (error instanceof Error) {
        console.error(`Error parsing localStorage value for key ${key}: ${error.message}`);
      }
      return initialValue;
    }
  });

  useEffect(() => {
    const handleStorageEvent = (event: StorageEvent) => {
      if (event.key === key && event.newValue) {
        try {
          setValue(JSON.parse(event.newValue));
        } catch (error) {
          if (error instanceof Error) {
            console.error(`Error parsing storage event value for key ${key}: ${error.message}`);
          }
        }
      }
    };

    window.addEventListener('storage', handleStorageEvent);

    return () => {
      window.removeEventListener('storage', handleStorageEvent);
    };
  }, [key]);

  const setValueWithStorage = (newValue: T | ((prev: T) => T)) => {
    const resolvedValue = typeof newValue === 'function' ? newValue(value) : newValue;
    setValue(resolvedValue);
    localStorage.setItem(key, JSON.stringify(resolvedValue));
  };

  return [value, setValueWithStorage];
}
