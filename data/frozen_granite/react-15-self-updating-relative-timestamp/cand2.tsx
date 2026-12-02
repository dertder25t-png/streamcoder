import React, { useEffect, useState } from 'react';

type TimeAgoLabelProps = {
  timestampMs?: number;
  now?: number;
};

export const TimeAgoLabel: React.FC<TimeAgoLabelProps> = ({
  timestampMs = Date.now(),
  now = Date.now(),
}) => {
  const [displayed, setDisplayed] = useState<string>('');
  const [intervalId, setIntervalId] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Clear any existing interval on unmount
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  const refresh = () => {
    const nowMs = now ?? Date.now();
    const diffMs = nowMs - timestampMs;

    if (diffMs < 60 * 1000) {
      setDisplayed('just now');
    } else if (diffMs < 60 * 60 * 1000) {
      const minutes = Math.floor(diffMs / (60 * 1000));
      setDisplayed(`${minutes}m ago`);
    } else {
      const hours = Math.floor(diffMs / (60 * 60 * 1000));
      setDisplayed(`${hours}h ago`);
    }
  };

  useEffect(() => {
    // Initial render
    refresh();

    // Set up interval to refresh every 30 seconds
    const intervalId = setInterval(refresh, 30_000);
    setIntervalId(intervalId);

    // Cleanup function returned by useEffect automatically clears interval
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [timestampMs, now]);

  return (
    <time dateTime={timestampMs.toString()}>
      {displayed}
    </time>
  );
};
