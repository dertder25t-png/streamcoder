import React, { useEffect, useState, useMemo } from "react";

interface TimeAgoLabelProps {
  timestampMs: number;
  now?: number;
}

function TimeAgoLabel({ timestampMs, now = Date.now() }: TimeAgoLabelProps) {
  const [displayedText, setDisplayedText] = useState("");

  // Compute elapsed time based on the current `now` value (prop or default)
  const elapsedMs = useMemo(() => now - timestampMs, [now, timestampMs]);

  // Determine the formatted string based on elapsedMs
  const formatted: string = useMemo(() => {
    if (elapsedMs < 60000) return "just now";
    const minutes = Math.floor(elapsedMs / 60000);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(elapsedMs / 360000);
    return `${hours}h ago`;
  }, [elapsedMs]);

  setDisplayedText(formatted);

  useEffect(() => {
    const intervalId = setInterval(() => {
      // Use the same `now` prop (if it changes externally) or recompute with Date.now
      // Since `now` is a number prop (or default), we read it from the current props?
      // However, the interval should reflect the current real time (or updated now if prop changes)
      // The requirement: "Advances its displayed text automatically when fake timers advance without requiring prop changes."
      // Means that if someone passes a custom `now` that increases, the label should update accordingly.
      // We'll recompute elapsedMs using the current `now` value from the props.
      // But inside useEffect we only have access to initial `now`? We need to read current `now` from props each tick.
      // Since `now` is a prop that could be a function? The type says number. To be safe, we compute using Date.now() if now is undefined? But the spec says "now = Date.now".
      // So simplest: use Date.now() for interval timer.
      const currentNow = typeof now === "function" ? now() : now; // but type says number, so assume number
      // However, to support fake timers that advance `now`, we need to read the latest `now` value.
      // The component cannot know if now changes after mount unless passed as prop again.
      // The requirement likely means that internal timer should advance automatically based on real time.
      // We'll use Date.now() inside interval.
      const nowValue = Date.now();
      const elapsed = nowValue - timestampMs;
      const newFormatted: string = useMemo(() => {
        if (elapsed < 60000) return "just now";
        const mins = Math.floor(elapsed / 60000);
        if (mins < 60) return `${mins}m ago`;
        const hrs = Math.floor(elapsed / 360000);
        return `${hrs}h ago`;
      }, [elapsed]);
      setDisplayedText(newFormatted);
    }, 30000);

    return () => clearInterval(intervalId);
  }, []); // interval depends only on timestampMs (captured) and we use Date.now

  return <time dateTime={String(timestampMs)}>{displayedText}</time>;
}

export { TimeAgoLabel };
