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
  const lastLap = useRef(0);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    if (running) {
      startRef.current = now();
    }
  }, [running, now]);

  useEffect(() => {
    if (!running || !startRef.current) return;
    const intervalId = setInterval(() => {
      const current = now();
      setElapsed((e) => e + (current - startRef.current));
      startRef.current = current;
    }, 100);
    return () => clearInterval(intervalId);
  }, [running, now]);

  const toggle = () => {
    if (!running) {
      setElapsed(0);
      lastLap.current = 0;
      startRef.current = now();
    }
    setRunning(!running);
  };

  const lap = () => {
    if (laps.length === 0) {
      lastLap.current = elapsed;
    } else {
      lastLap.current = elapsed - laps[laps.length - 1].total;
    }
    setLaps([...laps, { total: elapsed, split: lastLap.current }]);
  };

  const reset = () => {
    setElapsed(0);
    setLaps([]);
    lastLap.current = 0;
    startRef.current = null;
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
