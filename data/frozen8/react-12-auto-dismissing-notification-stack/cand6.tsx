import React, { useState, useEffect, useRef } from 'react';

interface Toast {
  id: string;
  message: string;
  durationMs?: number;
}

interface ToastListProps {
  toasts: Toast[];
  onDismiss: (id: string) => void;
  defaultDurationMs?: number;
}

const ToastList: React.FC<ToastListProps> = ({ toasts, onDismiss, defaultDurationMs = 4000 }) => {
  const [toastTimers, setToastTimers] = useState<{ [id: string]: NodeJS.Timeout | null }>({});
  const [pausedToasts, setPausedToasts] = useState<{ [id: string]: boolean }>({});

  useEffect(() => {
    toasts.forEach(toast => {
      if (!toastTimers[toast.id] && toast.durationMs !== 0) {
        const timer = setTimeout(() => {
          onDismiss(toast.id);
        }, toast.durationMs ?? defaultDurationMs);
        setToastTimers(prevTimers => ({ ...prevTimers, [toast.id]: timer }));
      }
    });
    return () => {
      toasts.forEach(toast => {
        if (toastTimers[toast.id]) {
          clearTimeout(toastTimers[toast.id]);
          setToastTimers(prevTimers => ({ ...prevTimers, [toast.id]: null }));
        }
      });
    };
  }, [toasts, onDismiss, defaultDurationMs, toastTimers]);

  const handleMouseEnter = (id: string) => {
    setPausedToasts(prevPaused => ({ ...prevPaused, [id]: true }));
  };

  const handleMouseLeave = (id: string) => {
    setPausedToasts(prevPaused => ({ ...prevPaused, [id]: false }));
  };

  const handleDismiss = (id: string) => {
    onDismiss(id);
    if (toastTimers[id]) {
      clearTimeout(toastTimers[id]);
      setToastTimers(prevTimers => ({ ...prevTimers, [id]: null }));
    }
  };

  return (
    <div>
      {toasts.map(toast => (
        <div
          key={toast.id}
          onMouseEnter={() => handleMouseEnter(toast.id)}
          onMouseLeave={() => handleMouseLeave(toast.id)}
        >
          <p>{toast.message}</p>
          <button onClick={() => handleDismiss(toast.id)}>Close</button>
        </div>
      ))}
    </div>
  );
};

export { ToastList };
