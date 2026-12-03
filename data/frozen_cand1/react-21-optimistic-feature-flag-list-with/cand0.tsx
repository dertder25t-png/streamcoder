import React, { useState, useEffect, useRef } from 'react';

interface OptimisticFeatureFlagsProps {
  flags: { id: string; label: string; enabled: boolean }[];
  onToggle: (id: string, nextEnabled: boolean) => Promise<void>;
}

const OptimisticFeatureFlags: React.FC<OptimisticFeatureFlagsProps> = ({ flags, onToggle }) => {
  const [flagStates, setFlagStates] = useState<{ id: string; enabled: boolean; error: string | null }[]>(flags.map(flag => ({ ...flag, error: null })));
  const toggleInProgress = useRef<{ [id: string]: boolean }>({});

  useEffect(() => {
    // Cleanup any in-progress toggles when the component unmounts
    return () => {
      for (const id in toggleInProgress.current) {
        if (toggleInProgress.current[id]) {
          toggleInProgress.current[id] = false;
        }
      }
    };
  }, []);

  const handleToggle = async (id: string) => {
    if (toggleInProgress.current[id]) return; // Prevent overlapping requests
    toggleInProgress.current[id] = true;

    try {
      const index = flagStates.findIndex(flag => flag.id === id);
      const nextEnabled = !flagStates[index].enabled;
      setFlagStates(prevStates =>
        prevStates.map((state, i) =>
          i === index ? { ...state, enabled: nextEnabled, error: null } : state
        )
      );

      await onToggle(id, nextEnabled);
    } catch (error) {
      if (error instanceof Error) {
        const index = flagStates.findIndex(flag => flag.id === id);
        setFlagStates(prevStates =>
          prevStates.map((state, i) =>
            i === index ? { ...state, enabled: !state.enabled, error: error.message } : state
          )
        );
      }
    } finally {
      toggleInProgress.current[id] = false;
    }
  };

  return (
    <div>
      {flagStates.map(flag => (
        <div key={flag.id}>
          <label>
            {flag.label}
            <input
              type="checkbox"
              checked={flag.enabled}
              onChange={() => handleToggle(flag.id)}
              role="switch"
              aria-checked={flag.enabled}
            />
          </label>
          {flag.error && <div role="alert">{flag.error}</div>}
        </div>
      ))}
    </div>
  );
};

export { OptimisticFeatureFlags };
