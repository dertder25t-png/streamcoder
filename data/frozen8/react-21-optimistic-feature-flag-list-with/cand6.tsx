import React, { useState, useCallback, useRef } from 'react';

interface Flag {
  id: string;
  label: string;
  enabled: boolean;
}

interface OptimisticFeatureFlagsProps {
  flags: Flag[];
  onToggle: (id: string, nextEnabled: boolean) => Promise<void>;
}

export const OptimisticFeatureFlags: React.FC<OptimisticFeatureFlagsProps> = ({ flags, onToggle }) => {
  const [flagStates, setFlagStates] = useState<Record<string, boolean>>(() =>
    flags.reduce((acc, flag) => ({ ...acc, [flag.id]: flag.enabled }), {})
  );

  const [flagErrors, setFlagErrors] = useState<Record<string, string | null>>(() =>
    flags.reduce((acc, flag) => ({ ...acc, [flag.id]: null }), {})
  );

  const toggleFlag = useCallback(
    async (id: string, nextEnabled: boolean) => {
      setFlagStates((prevStates) => ({ ...prevStates, [id]: nextEnabled }));

      try {
        await onToggle(id, nextEnabled);
        setFlagErrors((prevErrors) => ({ ...prevErrors, [id]: null }));
      } catch (error) {
        setFlagErrors((prevErrors) => ({ ...prevErrors, [id]: 'Failed to update' }));
        setFlagStates((prevStates) => ({ ...prevStates, [id]: !nextEnabled }));
      }
    },
    [onToggle]
  );

  return (
    <div>
      {flags.map((flag) => (
        <div key={flag.id}>
          <label>
            {flag.label}
            <input
              type="checkbox"
              role="switch"
              checked={flagStates[flag.id]}
              onChange={(e) => toggleFlag(flag.id, e.target.checked)}
              aria-checked={flagStates[flag.id]}
            />
          </label>
          {flagErrors[flag.id] && (
            <div role="alert" style={{ color: 'red' }}>
              {flagErrors[flag.id]}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
