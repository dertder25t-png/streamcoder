import React, { useEffect, useState } from 'react';

// Tricky edge cases:
// - What if timestampMs is in the future?
// - What if now is in the future?
// - How to handle timezone differences?
// - What if the component is unmounted before the interval fires?

export const TimeAgoLabel: React.FC<{ timestampMs: number; now?: () => number }> = ({ timestampMs, now = Date.now }) => {
  const [timeAgo, setTimeAgo] = useState<string>(formatTimeAgo(timestampMs, now()));

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeAgo(formatTimeAgo(timestampMs, now()));
    }, 30000);

    return () => clearInterval(interval);
  }, [timestampMs, now]);

  return <time dateTime={new Date(timestampMs).toISOString()}>{timeAgo}</time>;
};

const formatTimeAgo = (timestampMs: number, nowMs: number): string => {
  const diffMs = nowMs - timestampMs;
  const diffSecs = Math.floor(diffMs / 1000);

  if (diffSecs < 60) {
    return 'just now';
  } else if (diffSecs < 3600) {
    return `${Math.floor(diffSecs / 60)}m ago`;
  } else {
    return `${Math.floor(diffSecs / 3600)}h ago`;
  }
};
