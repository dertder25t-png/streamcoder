import { useState, useEffect } from 'react';

export function useLocalStorageState<T>(key: string, initialValue: T): [T, (val: T | ((prev: T) => T)) => void] {
  if (typeof window === 'undefined') {
    throw new Error('useLocalStorageState must be used in a browser environment');
  }

  const getInitialValue = () => {
    const storedValue = window.localStorage.getItem(key);
    return storedValue ? JSON.parse(storedValue) : initialValue;
  };

  const [value, setValue] = useState<T>(getInitialValue());

  useEffect(() => {
    window.addEventListener('storage', handleStorageEvent);

    return () => {
      window.removeEventListener('storage', handleStorageEvent);
    };
  }, [key]);

  const handleStorageEvent = (event: StorageEvent) => {
    if (event.key !== key) return;
    try {
      const newValue = JSON.parse(event.newValue!);
      setValue(newValue);
    } catch (error) {
      if (error instanceof Error) {
        console.error('Error parsing storage event value:', error.message);
      }
    }
  };

  const setValueWithCallback = (newVal: T | ((prev: T) => T)) => {
    const nextValue = typeof newVal === 'function' ? newVal(value) : newVal;
    window.localStorage.setItem(key, JSON.stringify(nextValue));
    setValue(nextValue);
  };

  return [value, setValueWithCallback];
}
