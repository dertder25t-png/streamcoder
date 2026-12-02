import React, { useState, useCallback, useRef } from 'react';

export interface Flag {
  id: string;
  label: string;
  enabled: boolean;
}

interface OptimisticFeatureFlagsProps {
  flags: Flag[];
  onToggle: (id: string, nextEnabled: boolean) => Promise<void>;
}

const OptimisticFeatureFlags: React.FC<OptimisticFeatureFlagsProps> = ({ flags, onToggle }) => {
  const [flagStates, setFlagStates] = useState<Record<string, boolean>>(() =>
    flags.reduce((acc, flag) => ({ ...acc, [flag.id]: flag.enabled }), {})
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const pendingToggle = useRef<Record<string, boolean>>({});

  const handleToggle = useCallback(
    async (id: string, nextEnabled: boolean) => {
      if (pendingToggle.current[id]) return; // Prevent overlapping requests
      pendingToggle.current[id] = true;

      try {
        await onToggle(id, nextEnabled);
        setFlagStates((prev) => ({ ...prev, [id]: nextEnabled }));
        setErrors((prev) => ({ ...prev, [id]: '' }));
      } catch (error) {
        if (error instanceof Error) {
          setErrors((prev) => ({ ...prev, [id]: error.message }));
        } else {
          setErrors((prev) => ({ ...prev, [id]: 'Failed to update' }));
        }
      } finally {
        pendingToggle.current[id] = false;
      }
    },
    [onToggle]
  );

  return (
    <div>
      {flags.map((flag) => (
        <label key={flag.id} style={{ display: 'block', margin: '10px 0' }}>
          <input
            type="checkbox"
            checked={flagStates[flag.id]}
            onChange={(e) => handleToggle(flag.id, e.target.checked)}
            role="switch"
            aria-checked={flagStates[flag.id]}
          />
          {flag.label}
          {errors[flag.id] && (
            <div role="alert" style={{ color: 'red', marginTop: '5px' }}>
              {errors[flag.id]}
            </div>
          )}
        </label>
      ))}
    </div>
  );
};

export { OptimisticFeatureFlags };
