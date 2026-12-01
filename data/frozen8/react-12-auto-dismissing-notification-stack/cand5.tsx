import React, { useState, useEffect, useRef } from 'react';

type Toast = {
  id: string;
  message: string;
  durationMs?: number;
};

interface ToastListProps {
  toasts: Toast[];
  onDismiss: (id: string) => void;
  defaultDurationMs?: number;
}

const ToastList: React.FC<ToastListProps> = ({ toasts, onDismiss, defaultDurationMs = 4000 }) => {
  const [toastsState, setToastsState] = useState<Toast[]>(toasts);

  useEffect(() => {
    setToastsState(toasts);
  }, [toasts]);

  const timers = useRef<{ [id: string]: NodeJS.Timeout | null }>({});

  const startTimer = (id: string, durationMs: number) => {
    if (durationMs === 0) return;
    timers.current[id] = setTimeout(() => {
      onDismiss(id);
    }, durationMs);
  };

  const clearTimer = (id: string) => {
    if (timers.current[id]) {
      clearTimeout(timers.current[id]);
      timers.current[id] = null;
    }
  };

  const handleMouseEnter = (id: string) => {
    clearTimer(id);
  };

  const handleMouseLeave = (id: string, durationMs: number) => {
    startTimer(id, durationMs);
  };

  const handleDismiss = (id: string) => {
    onDismiss(id);
    clearTimer(id);
  };

  useEffect(() => {
    toastsState.forEach((toast) => {
      if (!timers.current[toast.id]) {
        startTimer(toast.id, toast.durationMs ?? defaultDurationMs);
      }
    });
    return () => {
      Object.keys(timers.current).forEach((id) => {
        clearTimer(id);
      });
    };
  }, [toastsState, defaultDurationMs]);

  return (
    <div>
      {toastsState.map((toast) => (
        <div
          key={toast.id}
          onMouseEnter={() => handleMouseEnter(toast.id)}
          onMouseLeave={() => handleMouseLeave(toast.id, toast.durationMs ?? defaultDurationMs)}
        >
          {toast.message}
          <button onClick={() => handleDismiss(toast.id)}>X</button>
        </div>
      ))}
    </div>
  );
};

export { ToastList };
