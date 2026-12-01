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

const OptimisticFeatureFlags: React.FC<OptimisticFeatureFlagsProps> = ({ flags, onToggle }) => {
  const [toggleState, setToggleState] = useState<{ [id: string]: boolean }>({});
  const [lastConfirmedState, setLastConfirmedState] = useState<{ [id: string]: boolean }>({});
  const [errors, setErrors] = useState<{ [id: string]: string | null }>({});

  const toggleRef = useRef<{ [id: string]: boolean | null }>({});

  const handleToggle = useCallback(
    async (id: string) => {
      if (toggleRef.current[id] !== null) return;

      toggleRef.current[id] = !toggleState[id];
      setToggleState((prevState) => ({ ...prevState, [id]: !prevState[id] }));

      try {
        await onToggle(id, toggleState[id]);
        setLastConfirmedState((prevState) => ({ ...prevState, [id]: toggleState[id] }));
        setErrors((prevState) => ({ ...prevState, [id]: null }));
      } catch (error) {
        setToggleState((prevState) => ({ ...prevState, [id]: lastConfirmedState[id] }));
        setErrors((prevState) => ({ ...prevState, [id]: 'Failed to update' }));
      } finally {
        toggleRef.current[id] = null;
      }
    },
    [toggleState, onToggle, lastConfirmedState]
  );

  return (
    <div>
      {flags.map((flag) => (
        <div key={flag.id}>
          <input
            type="checkbox"
            checked={toggleState[flag.id] || flag.enabled}
            onChange={() => handleToggle(flag.id)}
            disabled={toggleRef.current[flag.id] !== null}
            aria-label={flag.label}
          />
          <label htmlFor={flag.id}>{flag.label}</label>
          {errors[flag.id] && (
            <div role="alert" style={{ color: 'red' }}>
              {errors[flag.id]}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export { OptimisticFeatureFlags };
