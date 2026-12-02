import React, { useEffect, useState } from 'react';

const TimeAgoLabel: React.FC<{ timestampMs: number; now?: () => number }> = ({
  timestampMs,
  now = Date.now,
}) => {
  const [timeAgo, setTimeAgo] = useState('');

  useEffect(() => {
    const calculateTimeAgo = () => {
      const diff = now() - timestampMs;
      const seconds = Math.floor(diff / 1000);
      if (seconds < 60) {
        setTimeAgo('just now');
      } else if (seconds < 3600) {
        setTimeAgo(`${Math.floor(seconds / 60)}m ago`);
      } else {
        setTimeAgo(`${Math.floor(seconds / 3600)}h ago`);
      }
    };

    const intervalId = setInterval(calculateTimeAgo, 30000);
    calculateTimeAgo(); // Initial call to set the time ago immediately

    return () => clearInterval(intervalId); // Cleanup on unmount
  }, [timestampMs, now]);

  return <time dateTime={new Date(timestampMs).toISOString()}>{timeAgo}</time>;
};

export { TimeAgoLabel };
