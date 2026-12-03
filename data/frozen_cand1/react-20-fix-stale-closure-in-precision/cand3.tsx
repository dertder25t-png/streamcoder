import { useEffect, useRef, useState } from "react";

// Tricky edge cases:
// - Ensure elapsed time is not affected by pausing and resuming
// - Lap should record accurate split time since the previous lap
// - Reset should stop any active timer, clear elapsed, and laps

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
  const lastNow = useRef(now());

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const now = lastNow.current;
      const nowNow = now();
      const timeSinceLast = nowNow - now;
      lastNow.current = nowNow;
      setElapsed((e) => e + timeSinceLast);
    }, 100);
    return () => clearInterval(id);
  }, [running]);

  const toggle = () => {
    if (!running) setElapsed(0);
    setRunning(!running);
  };

  const lap = () => {
    if (!laps.length) {
      lastLap.current = elapsed;
    } else {
      lastLap.current = elapsed - laps[laps.length - 1].split;
    }
    setLaps([...laps, { total: elapsed, split: elapsed - lastLap.current }]);
  };

  const reset = () => {
    setElapsed(0);
    setLaps([]);
    lastLap.current = 0;
    lastNow.current = now();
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
