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
  const lastLapTime = useRef(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    } else {
      const start = now();
      const id = setInterval(() => {
        const current = now();
        setElapsed((e) => e + (current - lastLapTime.current));
        lastLapTime.current = current;
      }, 100);
      timerRef.current = id;
      return () => clearInterval(id);
    }
  }, [running, now]);

  const toggle = () => {
    if (!running) {
      setElapsed(0);
      lastLapTime.current = now();
    }
    setRunning(!running);
  };

  const lap = () => {
    const total = elapsed;
    const split = running ? elapsed - lastLapTime.current : 0;
    setLaps([...laps, { total, split }]);
    lastLapTime.current = now();
  };

  const reset = () => {
    setElapsed(0);
    setLaps([]);
    lastLapTime.current = 0;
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
