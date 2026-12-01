import React, { useState, useCallback, useRef } from 'react';

type FeatureFlag = {
  id: string;
  label: string;
  enabled: boolean;
};

type OptimisticFeatureFlagsProps = {
  flags: FeatureFlag[];
  onToggle: (id: string, nextEnabled: boolean) => Promise<void>;
};

const OptimisticFeatureFlags: React.FC<OptimisticFeatureFlagsProps> = ({ flags, onToggle }) => {
  const [state, setState] = useState<FeatureFlag[]>(flags);
  const toggleRef = useRef<{ [id: string]: boolean }>({});

  const toggle = useCallback(async (flag: FeatureFlag) => {
    if (toggleRef.current[flag.id]) return; // Prevent overlapping requests
    toggleRef.current[flag.id] = true;

    const nextState = { ...flag, enabled: !flag.enabled };
    setState(prevState => prevState.map(f => (f.id === flag.id ? nextState : f)));

    try {
      await onToggle(flag.id, nextState.enabled);
    } catch {
      setState(prevState => prevState.map(f => (f.id === flag.id ? flag : f)));
    } finally {
      toggleRef.current[flag.id] = false;
    }
  }, [onToggle]);

  return (
    <div>
      {state.map(flag => (
        <div key={flag.id}>
          <input
            type="checkbox"
            checked={flag.enabled}
            onChange={() => toggle(flag)}
            role="switch"
            aria-checked={flag.enabled}
          />
          {flag.label}
          {toggleRef.current[flag.id] && <div role="alert">Failed to update</div>}
        </div>
      ))}
    </div>
  );
};

export { OptimisticFeatureFlags };
