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
  const [remainingTimes, setRemainingTimes] = useState<{ [id: string]: number }>({});
  const timeoutRefs = useRef<{ [id: string]: number | null }>({});

  useEffect(() => {
    toasts.forEach(toast => {
      if (!remainingTimes[toast.id]) {
        startTimer(toast);
      }
    });

    return () => {
      toasts.forEach(toast => {
        clearTimeout(timeoutRefs.current[toast.id]);
      });
    };
  }, [toasts, remainingTimes, defaultDurationMs, onDismiss]);

  const startTimer = (toast: Toast) => {
    const duration = toast.durationMs ?? defaultDurationMs;
    if (duration === 0) return;

    timeoutRefs.current[toast.id] = setTimeout(() => {
      onDismiss(toast.id);
    }, duration);
  };

  const handleMouseEnter = (id: string) => {
    clearTimeout(timeoutRefs.current[id]);
  };

  const handleMouseLeave = (id: string) => {
    if (remainingTimes[id]) {
      timeoutRefs.current[id] = setTimeout(() => {
        onDismiss(id);
      }, remainingTimes[id]);
    }
  };

  const handleDismiss = (id: string) => {
    clearTimeout(timeoutRefs.current[id]);
    onDismiss(id);
  };

  return (
    <div>
      {toasts.map(toast => (
        <div
          key={toast.id}
          onMouseEnter={() => handleMouseEnter(toast.id)}
          onMouseLeave={() => handleMouseLeave(toast.id)}
          style={{
            border: '1px solid #ccc',
            padding: '8px',
            margin: '4px',
            position: 'relative',
          }}
        >
          {toast.message}
          <button
            onClick={() => handleDismiss(toast.id)}
            style={{
              position: 'absolute',
              top: '4px',
              right: '4px',
            }}
          >
            X
          </button>
        </div>
      ))}
    </div>
  );
};

export { ToastList };
