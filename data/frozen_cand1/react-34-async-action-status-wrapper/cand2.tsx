import React, { useState, useCallback } from 'react';

// Trickiest edge case: How to handle multiple simultaneous executions?
// Boundary input: What happens if the async action throws an error?
// Cleanup requirement: Ensure that the state is reset when the component unmounts to avoid memory leaks.

export function useAsyncAction<T>(action: () => Promise<T>) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const execute = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await action();
    } catch (unknownError) {
      if (unknownError instanceof Error) {
        setError(unknownError);
      }
    } finally {
      setIsLoading(false);
    }
  }, [action]);

  return { execute, isLoading, error };
}
