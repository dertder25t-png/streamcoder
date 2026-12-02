import React, { useState, useRef } from 'react';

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
  const [toggledFlags, setToggledFlags] = useState<Record<string, boolean>>({});
  const [errorMessages, setErrorMessages] = useState<Record<string, string>>({});
  const togglePromises = useRef<Record<string, Promise<void> | undefined>>({});

  const handleToggle = async (id: string) => {
    if (togglePromises.current[id]) return;

    const nextEnabled = !toggledFlags[id];
    setToggledFlags({ ...toggledFlags, [id]: nextEnabled });

    try {
      togglePromises.current[id] = onToggle(id, nextEnabled);
      await togglePromises.current[id];
      togglePromises.current[id] = undefined;
      setErrorMessages({ ...errorMessages, [id]: '' });
    } catch (error) {
      if (error instanceof Error) {
        setErrorMessages({ ...errorMessages, [id]: error.message });
      } else {
        setErrorMessages({ ...errorMessages, [id]: 'Failed to update' });
      }
      setToggledFlags((prev) => {
        delete prev[id];
        return { ...prev };
      });
    }
  };

  return (
    <div>
      {flags.map((flag) => (
        <div key={flag.id}>
          <label>
            {flag.label}
            <input
              type="checkbox"
              checked={toggledFlags[id] !== undefined ? toggledFlags[id] : flag.enabled}
              onChange={() => handleToggle(flag.id)}
              role="switch"
              aria-checked={toggledFlags[id] !== undefined ? toggledFlags[id] : flag.enabled}
            />
          </label>
          {errorMessages[flag.id] && (
            <div role="alert" style={{ color: 'red' }}>
              {errorMessages[flag.id]}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export { OptimisticFeatureFlags };
