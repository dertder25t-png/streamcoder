import React, { useEffect, useState } from 'react';

const TimeAgoLabel: React.FC<{ timestampMs: number; now?: () => number }> = ({ timestampMs, now = Date.now }) => {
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
  if (diffSecs < 60) return 'just now';
  if (diffSecs < 60 * 60) return `${Math.floor(diffSecs / 60)}m ago`;
  return `${Math.floor(diffSecs / (60 * 60))}h ago`;
};

export { TimeAgoLabel };
