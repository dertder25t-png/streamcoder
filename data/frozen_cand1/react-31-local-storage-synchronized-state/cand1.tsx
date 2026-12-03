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
    const handleStorage = (event: StorageEvent) => {
      if (event.key === key) {
        try {
          const newValue = JSON.parse(event.newValue!);
          setValue(newValue);
        } catch (error) {
          if (error instanceof Error) {
            console.error(`Error parsing localStorage value for key ${key}: ${error.message}`);
          }
        }
      }
    };

    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }, [key]);

  const setValueWithStorage = (newValue: T | ((prev: T) => T)) => {
    const valueToStore = typeof newValue === 'function' ? newValue(value) : newValue;
    setValue(valueToStore);
    localStorage.setItem(key, JSON.stringify(valueToStore));
  };

  return [value, setValueWithStorage];
}
