import React, { useState, useEffect, useRef } from 'react';

// Tricky edge cases:
// - What if onDismiss is not provided?
// - How to handle multiple toasts with the same id?
// - What if a toast is dismissed before its duration elapses?
// - How to clean up timeouts when a component unmounts?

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
  const [toastStates, setToastStates] = useState<{ [id: string]: { duration: number; timer: NodeJS.Timeout | null } }>({});

  useEffect(() => {
    toasts.forEach(toast => {
      if (!toastStates[toast.id]) {
        setToastStates(prev => ({
          ...prev,
          [toast.id]: {
            duration: toast.durationMs ?? defaultDurationMs,
            timer: null,
          },
        }));
      }
    });

    return () => {
      Object.keys(toastStates).forEach(id => {
        if (toastStates[id].timer) {
          clearTimeout(toastStates[id].timer);
        }
      });
    };
  }, [toasts, defaultDurationMs, toastStates]);

  useEffect(() => {
    toasts.forEach(toast => {
      if (toastStates[toast.id] && toastStates[toast.id].duration > 0) {
        const timer = setTimeout(() => {
          onDismiss(toast.id);
        }, toastStates[toast.id].duration);
        setToastStates(prev => ({
          ...prev,
          [toast.id]: {
            ...prev[toast.id],
            timer,
          },
        }));
      }
    });
  }, [toasts, onDismiss, toastStates]);

  const handleMouseEnter = (id: string) => {
    if (toastStates[id] && toastStates[id].duration > 0) {
      clearTimeout(toastStates[id].timer);
      setToastStates(prev => ({
        ...prev,
        [id]: {
          ...prev[id],
          timer: null,
        },
      }));
    }
  };

  const handleMouseLeave = (id: string) => {
    if (toastStates[id] && toastStates[id].duration > 0) {
      const timer = setTimeout(() => {
        onDismiss(id);
      }, toastStates[id].duration);
      setToastStates(prev => ({
        ...prev,
        [id]: {
          ...prev[id],
          timer,
        },
      }));
    }
  };

  const handleCloseClick = (id: string) => {
    onDismiss(id);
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
          <button onClick={() => handleCloseClick(toast.id)}>Close</button>
        </div>
      ))}
    </div>
  );
};

export { ToastList };
