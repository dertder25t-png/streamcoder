import React, { useState, useCallback } from 'react';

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
  const [confirmedFlags, setConfirmedFlags] = useState<Flag[]>(flags);
  const [pendingRequests, setPendingRequests] = useState<Set<string>>(new Set());

  const toggleFlag = useCallback(
    async (id: string) => {
      if (pendingRequests.has(id)) return;

      setPendingRequests((prev) => new Set(prev).add(id));
      const flag = confirmedFlags.find((f) => f.id === id);

      if (!flag) return;

      try {
        const nextEnabled = !flag.enabled;
        setConfirmedFlags((prev) =>
          prev.map((f) => (f.id === id ? { ...f, enabled: nextEnabled } : f))
        );
        await onToggle(id, nextEnabled);
      } catch (error) {
        setConfirmedFlags((prev) =>
          prev.map((f) => (f.id === id ? { ...f, enabled: !nextEnabled } : f))
        );
      } finally {
        setPendingRequests((prev) => new Set(prev).delete(id));
      }
    },
    [confirmedFlags, onToggle]
  );

  return (
    <div>
      {confirmedFlags.map((flag) => (
        <div key={flag.id}>
          <label>
            <input
              type="checkbox"
              checked={flag.enabled}
              onChange={() => toggleFlag(flag.id)}
              disabled={pendingRequests.has(flag.id)}
            />
            {flag.label}
          </label>
          {pendingRequests.has(flag.id) && <div role="alert">Toggling...</div>}
        </div>
      ))}
    </div>
  );
};

export { OptimisticFeatureFlags };
