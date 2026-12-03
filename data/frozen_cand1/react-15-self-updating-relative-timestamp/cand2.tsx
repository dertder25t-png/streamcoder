import React, { useEffect, useState } from 'react';

// Trickiest edge cases:
// - Handling the exact boundary values (e.g., 59s as "just now", 60s as "1m ago")
// - Ensuring the interval timer is cleared when the component is unmounted
// - Handling time zone differences if not explicitly handled by the input

export const TimeAgoLabel: React.FC<{ timestampMs: number; now?: () => number }> = ({ timestampMs, now = Date.now }) => {
  const [timeAgo, setTimeAgo] = useState<string>(formatTimeAgo(timestampMs, now()));

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeAgo(formatTimeAgo(timestampMs, now()));
    }, 30000);

    return () => {
      clearInterval(interval);
    };
  }, [timestampMs, now]);

  return <time dateTime={new Date(timestampMs).toISOString()}>{timeAgo}</time>;
};

const formatTimeAgo = (timestampMs: number, now: number): string => {
  const diffMs = now - timestampMs;
  const diffSecs = Math.floor(diffMs / 1000);

  if (diffSecs < 60) {
    return 'just now';
  } else if (diffSecs < 3600) {
    return `${Math.floor(diffSecs / 60)}m ago`;
  } else {
    return `${Math.floor(diffSecs / 3600)}h ago`;
  }
};
