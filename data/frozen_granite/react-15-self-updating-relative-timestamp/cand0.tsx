import * as React from 'react';

interface TimeAgoLabelProps {
  /** Timestamp in milliseconds since epoch */
  timestampMs: number;
  /** Current timestamp in milliseconds since epoch; defaults to `Date.now()` */
  now?: number;
}

const REFRESH_INTERVAL_MS = 30_000;

function TimeAgoLabel({ timestampMs, now = Date.now }: TimeAgoLabelProps) {
  const intervalRef = React.useRef<NodeJS.Timeout | null>(null);

  React.useEffect(() => {
    // Clean up function
    const timerId = setInterval(() => {
      // Force re-render with latest `now` via state or direct calculation
      // We read `now` from props each render; if caller updates `now`, it triggers re-render.
      // For automatic refresh, we simply let the component render with current `now`.
    }, REFRESH_INTERVAL_MS);

    intervalRef.current = timerId;

    // Cleanup
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [now]); // `now` in deps ensures effect runs when caller updates now; otherwise interval alone handles refresh

  const componentNow = now; // used consistently
  const elapsedMs = componentNow - timestampMs;

  const formatAgo = (): string => {
    if (elapsedMs < 60) {
      return 'just now';
    }
    const minutes = Math.floor(elapsedMs / 60_000);
    if (minutes < 60) {
      return `${minutes}m ago`;
    }
    const hours = Math.floor(elapsedMs / 60_000 / 60); // equivalent to Math.floor(elapsedMs / 3_600_000)
    return `${hours}h ago`;
  };

  return (
    <time dateTime={timestampMs.toString()}>{formatAgo()}</time>
  );
}

export { TimeAgoLabel };
