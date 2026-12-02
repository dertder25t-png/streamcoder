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
  const [toastStates, setToastStates] = useState<{ [id: string]: { timer: NodeJS.Timeout | null; remaining: number } }>({});
  const timeoutRefs = useRef<{ [id: string]: NodeJS.Timeout | null }>({});

  useEffect(() => {
    toasts.forEach((toast) => {
      if (!toastStates[toast.id]) {
        setToastStates((prev) => ({
          ...prev,
          [toast.id]: { timer: null, remaining: toast.durationMs || defaultDurationMs },
        }));
      }
    });

    toasts.forEach((toast) => {
      const { timer, remaining } = toastStates[toast.id]!;
      if (timer) {
        clearTimeout(timer);
      }
      if (remaining > 0) {
        timeoutRefs.current[toast.id] = setTimeout(() => {
          onDismiss(toast.id);
          setToastStates((prev) => {
            const newState = { ...prev };
            delete newState[toast.id];
            return newState;
          });
        }, remaining);
      }
    });

    return () => {
      toasts.forEach((toast) => {
        const timer = timeoutRefs.current[toast.id];
        if (timer) {
          clearTimeout(timer);
        }
      });
    };
  }, [toasts, onDismiss, defaultDurationMs, toastStates]);

  const handleMouseEnter = (id: string) => {
    if (toastStates[id]) {
      const { timer, remaining } = toastStates[id]!;
      if (timer) {
        clearTimeout(timer);
        timeoutRefs.current[id] = null;
        setToastStates((prev) => ({
          ...prev,
          [id]: { timer: null, remaining },
        }));
      }
    }
  };

  const handleMouseLeave = (id: string) => {
    if (toastStates[id]) {
      const { remaining } = toastStates[id]!;
      if (remaining > 0) {
        timeoutRefs.current[id] = setTimeout(() => {
          onDismiss(id);
          setToastStates((prev) => {
            const newState = { ...prev };
            delete newState[id];
            return newState;
          });
        }, remaining);
      }
    }
  };

  const handleCloseClick = (id: string) => {
    onDismiss(id);
    setToastStates((prev) => {
      const newState = { ...prev };
      delete newState[id];
      return newState;
    });
  };

  return (
    <div>
      {toasts.map((toast) => (
        <div
          key={toast.id}
          onMouseEnter={() => handleMouseEnter(toast.id)}
          onMouseLeave={() => handleMouseLeave(toast.id)}
          style={{
            position: 'relative',
            padding: '8px',
            margin: '4px 0',
            background: '#f0f0f0',
            border: '1px solid #ccc',
            borderRadius: '4px',
          }}
        >
          <p>{toast.message}</p>
          <button onClick={() => handleCloseClick(toast.id)}>Close</button>
        </div>
      ))}
    </div>
  );
};

export { ToastList };
