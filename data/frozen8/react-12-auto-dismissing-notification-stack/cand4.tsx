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
  const [toastStates, setToastStates] = useState<{ [id: string]: number }>({});

  useEffect(() => {
    toasts.forEach((toast) => {
      if (!toastStates[toast.id]) {
        setToastStates((prev) => ({
          ...prev,
          [toast.id]: toast.durationMs ?? defaultDurationMs,
        }));
      }
    });

    const intervalIds: { [id: string]: NodeJS.Timeout | null } = {};

    toasts.forEach((toast) => {
      if (toastStates[toast.id] > 0) {
        intervalIds[toast.id] = setInterval(() => {
          setToastStates((prev) => ({
            ...prev,
            [toast.id]: prev[toast.id]! - 100,
          }));
        }, 100);
      }
    });

    return () => {
      Object.values(intervalIds).forEach((id) => {
        if (id) clearInterval(id);
      });
    };
  }, [toasts, onDismiss, defaultDurationMs, toastStates]);

  const handleMouseEnter = (id: string) => {
    setToastStates((prev) => ({
      ...prev,
      [id]: prev[toast.id]! > 0 ? prev[toast.id]! : 0,
    }));
  };

  const handleMouseLeave = (id: string) => {
    setToastStates((prev) => ({
      ...prev,
      [id]: prev[toast.id]! > 0 ? prev[toast.id]! : 0,
    }));
  };

  const handleDismiss = (id: string) => {
    onDismiss(id);
    setToastStates((prev) => ({ ...prev, [id]: 0 }));
  };

  return (
    <div>
      {toasts.map((toast) => (
        <div
          key={toast.id}
          style={{
            position: 'relative',
            marginBottom: '10px',
          }}
          onMouseEnter={() => handleMouseEnter(toast.id)}
          onMouseLeave={() => handleMouseLeave(toast.id)}
        >
          <p>{toast.message}</p>
          <button
            style={{
              position: 'absolute',
              right: '0',
              top: '0',
            }}
            onClick={() => handleDismiss(toast.id)}
          >
            X
          </button>
          {toastStates[toast.id] > 0 && (
            <div
              style={{
                position: 'absolute',
                right: '0',
                top: '20px',
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                color: 'white',
                padding: '2px 5px',
                borderRadius: '3px',
              }}
            >
              {toastStates[toast.id]}ms
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export { ToastList };
