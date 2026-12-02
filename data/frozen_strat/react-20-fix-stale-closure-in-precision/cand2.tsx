import { useEffect, useRef, useState } from "react";

function format(ms: number): string {
  const tenths = Math.floor(ms / 100) % 10;
  const seconds = Math.floor(ms / 1000) % 60;
  const minutes = Math.floor(ms / 60000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(minutes)}:${pad(seconds)}.${tenths}`;
}

type Lap = { total: number; split: number };

export function PrecisionTimer({ now = Date.now }: { now?: () => number }) {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<Lap[]>([]);
  const [lastLap, setLastLap] = useState(0);
  const startTime = useRef<number | null>(null);

  useEffect(() => {
    if (!running) {
      startTime.current = null;
      return;
    }

    if (!startTime.current) {
      startTime.current = now();
    }

    const interval = setInterval(() => {
      if (startTime.current) {
        setElapsed(now() - startTime.current);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [running, now]);

  const toggle = () => {
    if (!running) {
      setElapsed(0);
      startTime.current = null;
    } else {
      if (startTime.current) {
        setLastLap(now() - startTime.current);
      }
    }
    setRunning(!running);
  };

  const lap = () => {
    if (startTime.current) {
      setLaps([...laps, { total: now() - startTime.current, split: now() - startTime.current - lastLap.current }]);
    }
  };

  const reset = () => {
    setElapsed(0);
    setLaps([]);
    setLastLap(0);
    startTime.current = null;
  };

  return (
    <div>
      <div role="timer">{format(elapsed)}</div>
      <button type="button" onClick={toggle}>
        {running ? "Pause" : elapsed > 0 ? "Resume" : "Start"}
      </button>
      <button type="button" onClick={lap} disabled={!running}>
        Lap
      </button>
      <button type="button" onClick={reset}>
        Reset
      </button>
      <ol>
        {laps.map((l, i) => (
          <li key={i}>
            Lap {i + 1}: {format(l.total)} (+{format(l.split)})
          </li>
        ))}
      </ol>
    </div>
  );
}
