import React, { useState, useEffect } from 'react';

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
  const [flagStates, setFlagStates] = useState<{ [id: string]: { enabled: boolean, lastConfirmed: boolean, isToggling: boolean } }>({});

  useEffect(() => {
    flags.forEach(flag => {
      setFlagStates(prevState => ({
        ...prevState,
        [flag.id]: {
          enabled: flag.enabled,
          lastConfirmed: flag.enabled,
          isToggling: false
        }
      }));
    });
  }, [flags]);

  const toggleFlag = async (id: string, nextEnabled: boolean) => {
    if (flagStates[id].isToggling) return;
    setFlagStates(prevState => ({
      ...prevState,
      [id]: {
        ...prevState[id],
        isToggling: true
      }
    }));

    try {
      await onToggle(id, nextEnabled);
      setFlagStates(prevState => ({
        ...prevState,
        [id]: {
          ...prevState[id],
          enabled: nextEnabled,
          lastConfirmed: nextEnabled,
          isToggling: false
        }
      }));
    } catch (error) {
      if (error instanceof Error) {
        setFlagStates(prevState => ({
          ...prevState,
          [id]: {
            ...prevState[id],
            enabled: !nextEnabled,
            isToggling: false
          }
        }));
      }
    }
  };

  return (
    <div>
      {flags.map(flag => (
        <div key={flag.id} role="switch" aria-checked={flagStates[flag.id].enabled}>
          <input
            type="checkbox"
            checked={flagStates[flag.id].enabled}
            onChange={() => toggleFlag(flag.id, !flagStates[flag.id].enabled)}
            disabled={flagStates[flag.id].isToggling}
            style={{ display: 'none' }}
          />
          <label>
            {flag.label}
            {flagStates[flag.id].isToggling && <span style={{ marginLeft: '5px' }}>Updating...</span>}
            {flagStates[flag.id].isToggling && flagStates[flag.id].enabled !== flagStates[flag.id].lastConfirmed && (
              <span role="alert" style={{ marginLeft: '5px', color: 'red' }}>Failed to update</span>
            )}
          </label>
        </div>
      ))}
    </div>
  );
};

export { OptimisticFeatureFlags };
