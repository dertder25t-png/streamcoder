import React, { useState, useCallback } from 'react';

interface OptimisticFeatureFlagsProps {
  flags: { id: string; label: string; enabled: boolean }[];
  onToggle: (id: string, nextEnabled: boolean) => Promise<void>;
}

const OptimisticFeatureFlags: React.FC<OptimisticFeatureFlagsProps> = ({ flags, onToggle }) => {
  const [toggledFlags, setToggledFlags] = useState<{ [id: string]: boolean }>({});
  const [flagErrors, setFlagErrors] = useState<{ [id: string]: string | null }>({});

  const handleToggle = useCallback(
    (id: string) => async () => {
      if (toggledFlags[id] !== undefined) return; // Prevent overlapping requests

      setToggledFlags({ ...toggledFlags, [id]: !toggledFlags[id] }); // Optimistically update state

      try {
        await onToggle(id, !toggledFlags[id]);
        setFlagErrors({ ...flagErrors, [id]: null }); // Clear error if update succeeds
      } catch (error) {
        setFlagErrors({ ...flagErrors, [id]: 'Failed to update' }); // Set error if update fails
      } finally {
        setToggledFlags({ ...toggledFlags, [id]: undefined }); // Revert to confirmed state
      }
    },
    [toggledFlags, onToggle, flagErrors]
  );

  return (
    <div>
      {flags.map(flag => (
        <div key={flag.id}>
          <label>
            {flag.label}
            <input
              type="checkbox"
              checked={toggledFlags[flag.id] !== undefined ? toggledFlags[flag.id] : flag.enabled}
              onChange={handleToggle(flag.id)}
              role={toggledFlags[flag.id] !== undefined ? 'switch' : 'checkbox'}
              aria-checked={
                toggledFlags[flag.id] !== undefined ? toggledFlags[flag.id] : flag.enabled
              }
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

export { OptimisticFeatureFlags };
