import React, { useState, useCallback } from 'react';

// Tricky edge cases:
// - How to reset the state correctly on subsequent executions?
// - What if the promise is rejected but the component unmounts before the error is caught?
// - How to handle multiple simultaneous executions and their states?

export function useAsyncAction<T>(action: () => Promise<T>) {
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
      }
    } finally {
      setIsLoading(false);
    }
  }, [action]);

  return { execute, isLoading, error };
}
