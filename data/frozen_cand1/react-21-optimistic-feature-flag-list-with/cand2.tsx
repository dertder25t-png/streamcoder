import React, { useState, useCallback, useEffect } from 'react';

interface OptimisticFeatureFlagsProps {
  flags: { id: string; label: string; enabled: boolean }[];
  onToggle: (id: string, nextEnabled: boolean) => Promise<void>;
}

const OptimisticFeatureFlags: React.FC<OptimisticFeatureFlagsProps> = ({ flags, onToggle }) => {
  const [flagStates, setFlagStates] = useState<{ id: string; enabled: boolean; error: string | null }[]>(
    flags.map(flag => ({ ...flag, error: null }))
  );

  useEffect(() => {
    // Cleanup any pending requests when the component unmounts
    return () => {
      flagStates.forEach(({ id }) => {
        if (requests[id]) {
          requests[id].reject(new Error('Component unmounted'));
        }
      });
    };
  }, [flagStates]);

  const requests: { [id: string]: Promise<void> | null } = {};

  const toggleFlag = useCallback(
    async (id: string, nextEnabled: boolean) => {
      const flagIndex = flagStates.findIndex(flag => flag.id === id);
      if (flagIndex === -1) return;

      const currentFlagState = flagStates[flagIndex];
      const newFlagState = { ...currentFlagState, enabled: nextEnabled, error: null };

      setFlagStates(prevState =>
        prevState.map((flag, index) => (index === flagIndex ? newFlagState : flag))
      );

      if (requests[id]) {
        // If a request is already in flight, do nothing
        return;
      }

      requests[id] = onToggle(id, nextEnabled)
        .then(() => {
          // On success, keep the new state
          setFlagStates(prevState =>
            prevState.map((flag, index) => (index === flagIndex ? { ...newFlagState, error: null } : flag))
          );
        })
        .catch((error: unknown) => {
          if (error instanceof Error) {
            // On failure, revert the state and display an error
            setFlagStates(prevState =>
              prevState.map((flag, index) => (index === flagIndex ? { ...currentFlagState, error: error.message } : flag))
            );
          }
        })
        .finally(() => {
          // Clear the request
          requests[id] = null;
        });

      await requests[id];
    },
    [flagStates, onToggle]
  );

  return (
    <div>
      {flagStates.map(({ id, label, enabled, error }) => (
        <div key={id}>
          <label>
            <input
              type="checkbox"
              checked={enabled}
              onChange={() => toggleFlag(id, !enabled)}
              aria-checked={enabled}
            />
            {label}
          </label>
          {error && (
            <div role="alert" style={{ color: 'red' }}>
              {error}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export { OptimisticFeatureFlags };
