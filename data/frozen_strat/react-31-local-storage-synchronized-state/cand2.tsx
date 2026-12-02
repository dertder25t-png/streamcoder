import { useState, useEffect } from 'react';

export function useLocalStorageState<T>(
  key: string,
  initialValue: T
): [T, (val: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      if (error instanceof Error) {
        console.error(`Error reading localStorage key "${key}": ${error.name}: ${error.message}`);
      }
      return initialValue;
    }
  });

  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === key) {
        try {
          setValue(JSON.parse(event.newValue!));
        } catch (error) {
          if (error instanceof Error) {
            console.error(`Error parsing localStorage key "${key}": ${error.name}: ${error.message}`);
          }
          setValue(initialValue);
        }
      }
    };

    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }, [key, initialValue]);

  const setValueWithUpdater = (newValue: T | ((prev: T) => T)) => {
    setValue(prev => {
      const nextValue = typeof newValue === 'function' ? newValue(prev) : newValue;
      window.localStorage.setItem(key, JSON.stringify(nextValue));
      return nextValue;
    });
  };

  return [value, setValueWithUpdater];
}
