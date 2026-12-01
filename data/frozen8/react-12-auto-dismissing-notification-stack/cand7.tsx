import React, { useState, useEffect, useRef } from 'react';

type Toast = {
  id: string;
  message: string;
  durationMs?: number;
};

type ToastListProps = {
  toasts: Toast[];
  onDismiss: (id: string) => void;
  defaultDurationMs?: number;
};

const ToastList: React.FC<ToastListProps> = ({ toasts, onDismiss, defaultDurationMs = 4000 }) => {
  const [timers, setTimers] = useState<{ [id: string]: NodeJS.Timeout | null }>({});
  const [hoveredToast, setHoveredToast] = useState<string | null>(null);

  useEffect(() => {
    toasts.forEach((toast) => {
      if (!timers[toast.id]) {
        const timer = setTimeout(() => {
          if (toast.durationMs !== 0) {
            onDismiss(toast.id);
          }
        }, toast.durationMs ?? defaultDurationMs);
        setTimers((prev) => ({ ...prev, [toast.id]: timer }));
      }
    });

    return () => {
      Object.values(timers).forEach((timer) => {
        if (timer) clearTimeout(timer);
      });
    };
  }, [toasts, onDismiss, defaultDurationMs, timers]);

  const handleMouseEnter = (id: string) => {
    setHoveredToast(id);
  };

  const handleMouseLeave = (id: string) => {
    setHoveredToast(null);
  };

  const handleDismiss = (id: string) => {
    onDismiss(id);
    if (timers[id]) clearTimeout(timers[id]);
  };

  return (
    <div>
      {toasts.map((toast) => (
        <div
          key={toast.id}
          onMouseEnter={() => handleMouseEnter(toast.id)}
          onMouseLeave={() => handleMouseLeave(toast.id)}
          style={{
            opacity: hoveredToast === toast.id ? 0.5 : 1,
            pointerEvents: hoveredToast === toast.id ? 'none' : 'auto',
          }}
        >
          <p>{toast.message}</p>
          <button onClick={() => handleDismiss(toast.id)}>X</button>
        </div>
      ))}
    </div>
  );
};

export { ToastList };
