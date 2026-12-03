import { useState, useEffect } from 'react';

// Trickiest edge cases:
// - What if localStorage is not available (e.g., in a non-browser environment)?
// - How to handle parsing errors from localStorage?
// - What happens if another tab modifies the localStorage while we're reading it?
// - How to ensure type safety with JSON.stringify and JSON.parse?

export function useLocalStorageState<T>(key: string, initialValue: T): [T, (val: T | ((prev: T) => T)) => void] {
    const [state, setState] = useState<T>(() => {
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
        localStorage.setItem(key, JSON.stringify(state));
    }, [key, state]);

    useEffect(() => {
        const handleStorage = (event: StorageEvent) => {
            if (event.key === key) {
                try {
                    const parsedValue = JSON.parse(event.newValue || '');
                    setState(parsedValue);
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

    const setValue = (value: T | ((prev: T) => T)) => {
        setState(prevState => {
            const newValue = typeof value === 'function' ? value(prevState) : value;
            localStorage.setItem(key, JSON.stringify(newValue));
            return newValue;
        });
    };

    return [state, setValue];
}
