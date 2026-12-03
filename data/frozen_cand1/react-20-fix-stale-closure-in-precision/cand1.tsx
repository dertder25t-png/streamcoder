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
  const startTimestamp = useRef<number | null>(null);

  useEffect(() => {
    if (!running) {
      if (startTimestamp.current !== null) {
        setElapsed(now() - startTimestamp.current);
      }
      return;
    }
    startTimestamp.current = now();
    const id = setInterval(() => {
      setElapsed((e) => e + 100);
    }, 100);
    return () => clearInterval(id);
  }, [running, now]);

  const toggle = () => {
    if (!running) {
      startTimestamp.current = now();
      setElapsed(0);
    }
    setRunning(!running);
  };

  const lap = () => {
    if (running) {
      const currentElapsed = now() - startTimestamp.current!;
      const split = currentElapsed - lastLap.current;
      lastLap.current = currentElapsed;
      setLaps([...laps, { total: currentElapsed, split }]);
    }
  };

  const reset = () => {
    setElapsed(0);
    setLaps([]);
    startTimestamp.current = null;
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
