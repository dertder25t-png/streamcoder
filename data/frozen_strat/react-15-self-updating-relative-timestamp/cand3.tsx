import React, { useEffect, useState } from 'react';

export function TimeAgoLabel({ timestampMs, now = Date.now }: { timestampMs: number; now?: () => number }) {
  const [timeAgo, setTimeAgo] = useState<string>(calculateTimeAgo(timestampMs, now()));

  useEffect(() => {
    const intervalId = setInterval(() => {
      setTimeAgo(calculateTimeAgo(timestampMs, now()));
    }, 30000);

    return () => clearInterval(intervalId);
  }, [timestampMs, now]);

  return (
    <time dateTime={new Date(timestampMs).toISOString()}>
      {timeAgo}
    </time>
  );
}

function calculateTimeAgo(timestampMs: number, nowMs: number): string {
  const timeDiff = nowMs - timestampMs;
  if (timeDiff < 60000) {
    return 'just now';
  } else if (timeDiff < 3600000) {
    return `${Math.floor(timeDiff / 60000)}m ago`;
  } else {
    return `${Math.floor(timeDiff / 3600000)}h ago`;
  }
}
