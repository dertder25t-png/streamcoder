import { useState, useEffect } from 'react';

export function useAsyncAction<T>(action: () => Promise<T>) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    return () => {
      // Cleanup: Resetting states to their initial values when the component unmounts
      setIsLoading(false);
      setError(null);
    };
  }, []);

  const execute = async () => {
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
  };

  return { execute, isLoading, error };
}
