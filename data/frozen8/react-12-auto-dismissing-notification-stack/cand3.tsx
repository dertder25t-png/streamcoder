import React, { useState, useEffect, useRef } from 'react';

export interface Toast {
  id: string;
  message: string;
  durationMs?: number;
}

export interface ToastListProps {
  toasts: Toast[];
  onDismiss: (id: string) => void;
  defaultDurationMs?: number;
}

const ToastList: React.FC<ToastListProps> = ({ toasts, onDismiss, defaultDurationMs = 4000 }) => {
  const [toastStates, setToastStates] = useState<{ [id: string]: { timer: NodeJS.Timeout | null; remaining: number } }>({});
  const mouseEnterRefs = useRef<{ [id: string]: boolean }>({});

  useEffect(() => {
    toasts.forEach((toast) => {
      if (!toastStates[toast.id]) {
        setToastStates((prevStates) => ({
          ...prevStates,
          [toast.id]: {
            timer: null,
            remaining: toast.durationMs ?? defaultDurationMs,
          },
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
    Object.keys(toastStates).forEach((id) => {
      const { timer, remaining } = toastStates[id];
      if (timer) clearTimeout(timer);
      if (remaining > 0) {
        mouseEnterRefs.current[id] = false;
        setToastStates((prevStates) => ({
          ...prevStates,
          [id]: {
            ...prevStates[id],
            timer: setTimeout(() => {
              if (!mouseEnterRefs.current[id]) {
                onDismiss(id);
              }
            }, remaining),
          },
        }));
      }
    });
  }, [toastStates, onDismiss]);

  const handleMouseEnter = (id: string) => {
    mouseEnterRefs.current[id] = true;
  };

  const handleMouseLeave = (id: string) => {
    mouseEnterRefs.current[id] = false;
    if (toastStates[id].timer) {
      clearTimeout(toastStates[id].timer);
      setToastStates((prevStates) => ({
        ...prevStates,
        [id]: {
          ...prevStates[id],
          timer: setTimeout(() => {
            if (!mouseEnterRefs.current[id]) {
              onDismiss(id);
            }
          }, toastStates[id].remaining),
        },
      }));
    }
  };

  const handleCloseClick = (id: string) => {
    onDismiss(id);
  };

  return (
    <div>
      {toasts.map((toast) => (
        <div
          key={toast.id}
          onMouseEnter={() => handleMouseEnter(toast.id)}
          onMouseLeave={() => handleMouseLeave(toast.id)}
        >
          <div>{toast.message}</div>
          <button onClick={() => handleCloseClick(toast.id)}>X</button>
        </div>
      ))}
    </div>
  );
};

export default ToastList;
