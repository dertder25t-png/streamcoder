import { useState, useEffect } from 'react';

export function useLocalStorageState<T>(key: string, initialValue: T): [T, (val: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => {
    const storedValue = localStorage.getItem(key);
    return storedValue ? JSON.parse(storedValue) : initialValue;
  });

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === key) {
        setValue(JSON.parse(event.newValue!));
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [key]);

  const setValueWithStorage = (newValue: T | ((prev: T) => T)) => {
    const valueToSet = newValue instanceof Function ? newValue(value) : newValue;
    setValue(valueToSet);
    localStorage.setItem(key, JSON.stringify(valueToSet));
  };

  return [value, setValueWithStorage];
}
