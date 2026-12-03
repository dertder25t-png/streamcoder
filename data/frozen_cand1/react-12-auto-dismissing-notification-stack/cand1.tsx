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
  const [toastState, setToastState] = useState<{ [id: string]: { timer: NodeJS.Timeout | null; remainingTime: number } }>({});

  useEffect(() => {
    toasts.forEach((toast) => {
      if (!toastState[toast.id]) {
        let timer: NodeJS.Timeout | null = null;
        let remainingTime = toast.durationMs ?? defaultDurationMs;

        const startTimer = () => {
          timer = setInterval(() => {
            remainingTime -= 100;
            setToastState((prevState) => ({
              ...prevState,
              [toast.id]: { timer, remainingTime },
            }));
            if (remainingTime <= 0) {
              onDismiss(toast.id);
              clearInterval(timer);
            }
          }, 100);
        };

        setToastState((prevState) => ({
          ...prevState,
          [toast.id]: { timer, remainingTime },
        }));

        if (remainingTime !== 0) {
          startTimer();
        }
      }
    });

    return () => {
      toasts.forEach((toast) => {
        if (toastState[toast.id]?.timer) {
          clearInterval(toastState[toast.id].timer);
        }
      });
    };
  }, [toasts, onDismiss, defaultDurationMs]);

  const handleMouseEnter = (id: string) => {
    if (toastState[id]?.timer) {
      clearInterval(toastState[id].timer);
    }
  };

  const handleMouseLeave = (id: string) => {
    if (toastState[id]?.remainingTime > 0) {
      toastState[id].timer = setInterval(() => {
        toastState[id].remainingTime -= 100;
        setToastState((prevState) => ({
          ...prevState,
          [id]: { timer: prevState[id].timer, remainingTime: prevState[id].remainingTime },
        }));
        if (toastState[id].remainingTime <= 0) {
          onDismiss(id);
          clearInterval(prevState[id].timer);
        }
      }, 100);
    }
  };

  const handleDismiss = (id: string) => {
    onDismiss(id);
    if (toastState[id]?.timer) {
      clearInterval(toastState[id].timer);
    }
  };

  return (
    <div>
      {toasts.map((toast) => (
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
