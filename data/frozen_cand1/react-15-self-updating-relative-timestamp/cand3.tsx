import React, { useEffect, useState } from 'react';

// Trickiest edge cases:
// - Handling the transition from "just now" to "1m ago" smoothly.
// - Ensuring the interval is cleared on unmount to prevent memory leaks.
// - Handling large time differences that might require multiple unit transitions.

export const TimeAgoLabel: React.FC<{ timestampMs: number; now?: () => number }> = ({ timestampMs, now = Date.now }) => {
  const [timeAgo, setTimeAgo] = useState<string>(formatTimeAgo(timestampMs, now()));

  useEffect(() => {
    const intervalId = setInterval(() => {
      setTimeAgo(formatTimeAgo(timestampMs, now()));
    }, 30 * 1000);

    return () => {
      clearInterval(intervalId);
    };
  }, [timestampMs, now]);

  return <time dateTime={new Date(timestampMs).toISOString()}>{timeAgo}</time>;
};

const formatTimeAgo = (timestampMs: number, nowMs: number): string => {
  const diffMs = nowMs - timestampMs;
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffSecs / 3600);

  if (diffSecs < 60) {
    return 'just now';
  } else if (diffMins < 60) {
    return `${diffMins}m ago`;
  } else {
    return `${diffHours}h ago`;
  }
};
