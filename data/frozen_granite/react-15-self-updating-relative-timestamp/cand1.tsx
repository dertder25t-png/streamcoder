import * as React from 'react';

function TimeAgoLabel({ timestampMs, now = Date.now }: { timestampMs: number; now?: number }) {
  const intervalRef = React.useRef<NodeJS.Timeout | null>(null);

  // Calculate age in seconds and minutes/hours with precise boundaries
  const calculateAgo = (): string => {
    const nowTime = now ?? Date.now();
    const timestamp = timestampMs ?? nowTime;
    const diffMs = nowTime - timestamp;
    if (diffMs < 60_000) {
      // less than 60 seconds -> "just now"
      return 'just now';
    }
    if (diffMs < 60 * 60_000) {
      // less than 60 minutes -> "{n}m ago" with n >= 1
      const minutes = Math.floor(diffMs / 60_000);
      return `${minutes}m ago`;
    }
    // 60 minutes or more -> "{n}h ago" with n >= 1
    const hours = Math.floor(diffMs / 60_000 / 60);
    return `${hours}h ago`;
  };

  const currentLabel = React.useMemo(() => calculateAgo(), [timestampMs, now]);

  const refresh = React.useEffect(() => {
    if (intervalRef.current) return; // already set, safety

    const timerId = setInterval(() => {
      // No need to re-render label here; calculateAgo uses current props/now
      // which may be updated externally (e.g., fake timer), so label recalculates on next render
    }, 30_000);

    intervalRef.current = timerId;

    // Cleanup on unmount or when interval changes
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [timestampMs, now]);

  return (
    <time dateTime={String(timestampMs)}>{currentLabel}</time>
  );
}

export { TimeAgoLabel };
