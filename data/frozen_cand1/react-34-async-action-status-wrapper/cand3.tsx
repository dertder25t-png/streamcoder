import React, { useState, useCallback } from 'react';

// Edge cases to consider:
// 1. How to reset the state when the action is executed again.
// 2. How to handle errors gracefully without leaking them to the component.
// 3. How to ensure the component is unmounted before the promise resolves or rejects.
// 4. How to manage concurrent executions and ensure the correct state is set.

export function useAsyncAction<T>(action: () => Promise<T>): { execute: () => Promise<void>; isLoading: boolean; error: Error | null } {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const execute = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      await action();
    } catch (error) {
      if (error instanceof Error) {
        setError(error);
      } else {
        setError(new Error('An unknown error occurred'));
      }
    } finally {
      setIsLoading(false);
    }
  }, [action]);

  return { execute, isLoading, error };
}
