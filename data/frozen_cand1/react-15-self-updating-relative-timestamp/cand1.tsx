import React, { useEffect, useState } from 'react';

const timeAgoLabel = (timestampMs: number, now: () => number = Date.now): string => {
  const diffMs = now() - timestampMs;
  const diffSecs = Math.floor(diffMs / 1000);

  if (diffSecs < 60) {
    return 'just now';
  } else if (diffSecs < 3600) {
    return `${Math.floor(diffSecs / 60)}m ago`;
  } else {
    return `${Math.floor(diffSecs / 3600)}h ago`;
  }
};

const TimeAgoLabel: React.FC<{ timestampMs: number, now?: () => number }> = ({ timestampMs, now = Date.now }) => {
  const [label, setLabel] = useState(timeAgoLabel(timestampMs, now));

  useEffect(() => {
    const intervalId = setInterval(() => {
      setLabel(timeAgoLabel(timestampMs, now));
    }, 30000);

    return () => clearInterval(intervalId);
  }, [timestampMs, now]);

  return <time dateTime={new Date(timestampMs).toISOString()}>{label}</time>;
};

export { TimeAgoLabel };
