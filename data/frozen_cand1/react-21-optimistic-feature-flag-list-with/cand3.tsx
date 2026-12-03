import React, { useState, useCallback, useRef } from 'react';

// Trickiest edge cases:
// 1. Concurrent toggles on the same flag.
// 2. Handling errors without disrupting other flags.
// 3. Reverting to the last confirmed state only for the failed flag.
// 4. Ensuring the UI reflects the new state optimistically before persistence.

interface OptimisticFeatureFlagsProps {
  flags: { id: string; label: string; enabled: boolean }[];
  onToggle: (id: string, nextEnabled: boolean) => Promise<void>;
}

export const OptimisticFeatureFlags: React.FC<OptimisticFeatureFlagsProps> = ({ flags, onToggle }) => {
  const [state, setState] = useState<{ id: string; enabled: boolean; pending: boolean }[]>(flags.map(flag => ({ ...flag, pending: false })));

  const pendingRequests = useRef<{ [id: string]: boolean }>({});

  const toggle = useCallback(async (id: string) => {
    if (pendingRequests.current[id]) return;

    pendingRequests.current[id] = true;

    try {
      const index = state.findIndex(flag => flag.id === id);
      const newState = [...state];
      newState[index].enabled = !newState[index].enabled;
      newState[index].pending = true;
      setState(newState);

      await onToggle(id, newState[index].enabled);

      newState[index].pending = false;
      setState(newState);
    } catch (error) {
      if (error instanceof Error) {
        const index = state.findIndex(flag => flag.id === id);
        const newState = [...state];
        newState[index].enabled = !newState[index].enabled; // Revert to previous state
        setState(newState);
      }
    } finally {
      delete pendingRequests.current[id];
    }
  }, [state, onToggle]);

  return (
    <div>
      {state.map(flag => (
        <div key={flag.id}>
          <label>
            {flag.label}
            <input
              type="checkbox"
              checked={flag.enabled}
              onChange={() => toggle(flag.id)}
              disabled={flag.pending}
              role="switch"
              aria-checked={flag.enabled}
            />
          </label>
          {flag.pending && <span role="alert">Pending...</span>}
          {flag.enabled && <span role="alert">Failed to update</span>}
        </div>
      ))}
    </div>
  );
};
