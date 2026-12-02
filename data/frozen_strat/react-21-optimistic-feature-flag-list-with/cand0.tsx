import React, { useState, useEffect, useRef } from 'react';

interface Flag {
  id: string;
  label: string;
  enabled: boolean;
}

interface OptimisticFeatureFlagsProps {
  flags: Flag[];
  onToggle: (id: string, nextEnabled: boolean) => Promise<void>;
}

const OptimisticFeatureFlags: React.FC<OptimisticFeatureFlagsProps> = ({ flags, onToggle }) => {
  const [flagStates, setFlagStates] = useState<Flag[]>(flags);
  const toggleInProgress = useRef<{ [id: string]: boolean }>({});

  useEffect(() => {
    setFlagStates(flags);
  }, [flags]);

  const handleToggle = async (id: string) => {
    if (toggleInProgress.current[id]) return;
    toggleInProgress.current[id] = true;

    const flagIndex = flagStates.findIndex(flag => flag.id === id);
    if (flagIndex === -1) return;

    const nextEnabled = !flagStates[flagIndex].enabled;
    const newFlags = [...flagStates];
    newFlags[flagIndex].enabled = nextEnabled;
    setFlagStates(newFlags);

    try {
      await onToggle(id, nextEnabled);
    } catch (error) {
      if (error instanceof Error) {
        const newFlags = [...flagStates];
        newFlags[flagIndex].enabled = !nextEnabled; // Revert to previous state
        setFlagStates(newFlags);
        alert(`Failed to update ${flagStates[flagIndex].label}`);
      }
    } finally {
      delete toggleInProgress.current[id];
    }
  };

  return (
    <div>
      {flagStates.map(flag => (
        <div key={flag.id}>
          <label>
            <input
              type="checkbox"
              checked={flag.enabled}
              onChange={() => handleToggle(flag.id)}
              role="switch"
              aria-checked={flag.enabled}
            />
            {flag.label}
          </label>
        </div>
      ))}
    </div>
  );
};

export { OptimisticFeatureFlags };
