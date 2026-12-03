// Tricky edge cases:
// - What if localStorage is disabled in the browser?
// - What if initialValue is not serializable to JSON?
// - What if storage event is triggered by a different tab?
// - How to handle initial read error from localStorage?

import { useState, useEffect } from 'react';

export function useLocalStorageState<T>(key: string, initialValue: T): [T, (val: T | ((prev: T) => T)) => void] {
    // Read initial value from localStorage or use initialValue
    const readInitialValue = () => {
        try {
            const storedValue = localStorage.getItem(key);
            if (storedValue) {
                return JSON.parse(storedValue) as T;
            }
        } catch (error) {
            if (error instanceof Error) {
                console.error(`Error reading initial value for key ${key}: ${error.message}`);
            }
        }
        return initialValue;
    };

    const [state, setState] = useState(readInitialValue());

    // Update localStorage when state changes
    useEffect(() => {
        localStorage.setItem(key, JSON.stringify(state));
    }, [key, state]);

    // Handle storage events from other tabs
    useEffect(() => {
        const handleStorageEvent = (event: StorageEvent) => {
            if (event.key === key) {
                try {
                    const parsedValue = JSON.parse(event.newValue!);
                    setState(parsedValue);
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

    // Return state and setValue
    return [state, setState];
}
