import { useState, useEffect } from 'react';

// Tricky edge cases:
// - What if localStorage is not available (e.g., in a non-browser environment)?
// - What if the initial value is not JSON-serializable?
// - How to handle storage events from other tabs that modify the same key?
// - What if the storage event's newValue is not a valid JSON string?

export function useLocalStorageState<T>(key: string, initialValue: T): [T, (val: T | ((prev: T) => T)) => void] {
  // Read initial value from localStorage or fall back to initialValue
  const readValue = () => {
    try {
      const storedValue = localStorage.getItem(key);
      return storedValue ? JSON.parse(storedValue) : initialValue;
    } catch (error) {
      if (error instanceof Error) {
        console.error(`Error reading localStorage key ${key}: ${error.message}`);
      }
      return initialValue;
    }
  };

  const [value, setValue] = useState<T>(readValue);

  // Update localStorage when state setter is invoked
  const setValueWithStorage = (newValue: T | ((prev: T) => T)) => {
    try {
      const valueToStore = typeof newValue === 'function' ? newValue(value) : newValue;
      localStorage.setItem(key, JSON.stringify(valueToStore));
      setValue(valueToStore);
    } catch (error) {
      if (error instanceof Error) {
        console.error(`Error setting localStorage key ${key}: ${error.message}`);
      }
    }
  };

  // Listen to window storage events and update state if another tab modifies the same key
  useEffect(() => {
    const handleStorageEvent = (event: StorageEvent) => {
      if (event.key === key) {
        try {
          const newValue = JSON.parse(event.newValue || 'null');
          setValue(newValue);
        } catch (error) {
          if (error instanceof Error) {
            console.error(`Error parsing localStorage key ${key}: ${error.message}`);
          }
        }
      }
    };

    window.addEventListener('storage', handleStorageEvent);

    return () => {
      window.removeEventListener('storage', handleStorageEvent);
    };
  }, [key]);

  return [value, setValueWithStorage];
}
