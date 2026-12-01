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
  const [toastStates, setToastStates] = useState<{ [id: string]: { timer: NodeJS.Timeout | null; remainingTime: number } }>({});

  useEffect(() => {
    toasts.forEach((toast) => {
      if (!toastStates[toast.id]) {
        setToastStates((prev) => ({
          ...prev,
          [toast.id]: { timer: null, remainingTime: toast.durationMs ?? defaultDurationMs },
        }));
      }
    });

    return () => {
      Object.keys(toastStates).forEach((id) => {
        if (toastStates[id].timer) {
          clearTimeout(toastStates[id].timer);
        }
      });
    };
  }, [toasts, defaultDurationMs, toastStates]);

  useEffect(() => {
    toasts.forEach((toast) => {
      if (toastStates[toast.id].remainingTime > 0) {
        const timer = setTimeout(() => {
          onDismiss(toast.id);
          setToastStates((prev) => {
            const newState = { ...prev };
            delete newState[toast.id];
            return newState;
          });
        }, toastStates[toast.id].remainingTime);
        setToastStates((prev) => ({
          ...prev,
          [toast.id]: { ...prev[toast.id], timer },
        }));
      }
    });
  }, [toasts, onDismiss, toastStates]);

  const handleMouseEnter = (id: string) => {
    if (toastStates[id].timer) {
      clearTimeout(toastStates[id].timer);
      setToastStates((prev) => ({
        ...prev,
        [id]: { ...prev[id], timer: null },
      }));
    }
  };

  const handleMouseLeave = (id: string) => {
    if (toastStates[id].remainingTime > 0) {
      const timer = setTimeout(() => {
        onDismiss(id);
        setToastStates((prev) => {
          const newState = { ...prev };
          delete newState[id];
          return newState;
        });
      }, toastStates[id].remainingTime);
      setToastStates((prev) => ({
        ...prev,
        [id]: { ...prev[id], timer },
      }));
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
            padding: '10px',
            border: '1px solid #ccc',
            marginBottom: '10px',
            cursor: 'pointer',
          }}
        >
          <p>{toast.message}</p>
          <button
            onClick={() => handleCloseClick(toast.id)}
            style={{
              position: 'absolute',
              top: '50%',
              right: '10px',
              transform: 'translateY(-50%)',
              padding: '5px 10px',
              border: 'none',
              background: 'red',
              color: 'white',
              cursor: 'pointer',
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
