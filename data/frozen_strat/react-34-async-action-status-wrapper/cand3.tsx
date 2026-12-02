import React, { useState, useCallback } from 'react';

interface AsyncActionResult<T> {
  execute: () => Promise<void>;
  isLoading: boolean;
  error: Error | null;
}

export function useAsyncAction<T>(action: () => Promise<T>): AsyncActionResult<T> {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  const execute = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await action();
    } catch (error: unknown) {
      if (error instanceof Error) {
        setError(error);
      }
    } finally {
      setIsLoading(false);
    }
  }, [action]);

  return { execute, isLoading, error };
}
