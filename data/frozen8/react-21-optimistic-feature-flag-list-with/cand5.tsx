import React, { useState } from 'react';

interface OptimisticFeatureFlagsProps {
  flags: { id: string; label: string; enabled: boolean }[];
  onToggle: (id: string, nextEnabled: boolean) => Promise<void>;
}

const OptimisticFeatureFlags: React.FC<OptimisticFeatureFlagsProps> = ({ flags, onToggle }) => {
  const [flagStates, setFlagStates] = useState<{ [key: string]: { enabled: boolean; error: string | null } }>({});

  const handleToggle = async (id: string, nextEnabled: boolean) => {
    if (flagStates[id]?.inFlight) return;

    setFlagStates((prev) => ({
      ...prev,
      [id]: { ...prev[id], enabled: nextEnabled, inFlight: true },
    }));

    try {
      await onToggle(id, nextEnabled);
    } catch (error) {
      setFlagStates((prev) => ({
        ...prev,
        [id]: { ...prev[id], enabled: !nextEnabled, error: 'Failed to update', inFlight: false },
      }));
    } finally {
      setFlagStates((prev) => ({
        ...prev,
        [id]: { ...prev[id], inFlight: false },
      }));
    }
  };

  return (
    <div>
      {flags.map((flag) => (
        <div key={flag.id}>
          <input
            type="checkbox"
            role="switch"
            checked={flagStates[flag.id]?.enabled ?? flag.enabled}
            onChange={(e) => handleToggle(flag.id, e.target.checked)}
          />
          {flag.label}
          {flagStates[flag.id]?.error && (
            <span role="alert" style={{ color: 'red' }}>
              {flagStates[flag.id]?.error}
            </span>
          )}
        </div>
      ))}
    </div>
  );
};

export { OptimisticFeatureFlags };
