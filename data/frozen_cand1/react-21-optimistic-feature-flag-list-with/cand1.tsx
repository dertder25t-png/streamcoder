import React, { useState, useEffect, useRef } from 'react';

type FeatureFlag = { id: string; label: string; enabled: boolean };

interface OptimisticFeatureFlagsProps {
  flags: FeatureFlag[];
  onToggle: (id: string, nextEnabled: boolean) => Promise<void>;
}

const OptimisticFeatureFlags: React.FC<OptimisticFeatureFlagsProps> = ({ flags, onToggle }) => {
  const [flagStates, setFlagStates] = useState<{ [id: string]: boolean }>({});
  const [errorMessages, setErrorMessages] = useState<{ [id: string]: string | null }>({});
  const requestInProgress = useRef<{ [id: string]: boolean }>({});

  useEffect(() => {
    // Initialize state with current flag values
    setFlagStates(flags.reduce((acc, flag) => ({ ...acc, [flag.id]: flag.enabled }), {}));
  }, [flags]);

  const toggleFlag = async (id: string) => {
    if (requestInProgress.current[id]) return; // Prevent overlapping requests
    requestInProgress.current[id] = true;

    try {
      const nextEnabled = !flagStates[id];
      setFlagStates({ ...flagStates, [id]: nextEnabled });
      await onToggle(id, nextEnabled);
      setErrorMessages({ ...errorMessages, [id]: null });
    } catch (error) {
      if (error instanceof Error) {
        setErrorMessages({ ...errorMessages, [id]: error.message });
      }
      // Revert to confirmed state if update fails
      setFlagStates({ ...flagStates, [id]: flags.find(flag => flag.id === id)?.enabled ?? false });
    } finally {
      requestInProgress.current[id] = false;
    }
  };

  return (
    <div>
      {flags.map(flag => (
        <div key={flag.id} role="checkbox" aria-checked={flagStates[flag.id]} onClick={() => toggleFlag(flag.id)}>
          {flag.label}
          {flagStates[flag.id] ? ' ON' : ' OFF'}
          {errorMessages[flag.id] && <span role="alert" style={{ marginLeft: '5px', color: 'red' }}>{errorMessages[flag.id]}</span>}
        </div>
      ))}
    </div>
  );
};

export { OptimisticFeatureFlags };
