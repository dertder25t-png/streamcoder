import React, { useState } from 'react';

export function useAsyncAction<T>(action: () => Promise<T>): { execute: () => Promise<void>; isLoading: boolean; error: Error | null } {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const execute = async () => {
        setIsLoading(true);
        setError(null);
        try {
            await action();
        } catch (err: unknown) {
            if (err instanceof Error) {
                setError(err);
            } else {
                setError(new Error('An unknown error occurred'));
            }
        } finally {
            setIsLoading(false);
        }
    };

    return { execute, isLoading, error };
}
