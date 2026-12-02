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
  const [toastStates, setToastStates] = useState<{ [id: string]: { timeoutId: NodeJS.Timeout | null; remainingTime: number } }>({});
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (toasts.length > 0) {
      intervalRef.current = setInterval(() => {
        setToastStates(prevStates => {
          const newStates = { ...prevStates };
          for (const id in newStates) {
            if (newStates[id].remainingTime > 0) {
              newStates[id].remainingTime -= 100;
            } else {
              onDismiss(id);
              delete newStates[id];
            }
          }
          return newStates;
        });
      }, 100);
    }

    return () => {
      clearInterval(intervalRef.current);
    };
  }, [toasts, onDismiss]);

  useEffect(() => {
    for (const toast of toasts) {
      if (!toastStates[toast.id]) {
        setToastStates(prevStates => ({
          ...prevStates,
          [toast.id]: {
            timeoutId: null,
            remainingTime: toast.durationMs || defaultDurationMs
          }
        }));
      }
    }
  }, [toasts, toastStates, defaultDurationMs]);

  const handleMouseEnter = (id: string) => {
    setToastStates(prevStates => {
      const newState = { ...prevStates };
      if (newState[id] && newState[id].remainingTime > 0) {
        clearInterval(intervalRef.current);
      }
      return newState;
    });
  };

  const handleMouseLeave = (id: string) => {
    setToastStates(prevStates => {
      const newState = { ...prevStates };
      if (newState[id] && newState[id].remainingTime > 0) {
        intervalRef.current = setInterval(() => {
          setToastStates(prevStates => {
            const newStates = { ...prevStates };
            if (newStates[id] && newStates[id].remainingTime > 0) {
              newStates[id].remainingTime -= 100;
            } else {
              onDismiss(id);
              delete newStates[id];
            }
            return newStates;
          });
        }, 100);
      }
      return newState;
    });
  };

  const handleCloseClick = (id: string) => {
    clearInterval(intervalRef.current);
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
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '8px',
            border: '1px solid #ccc',
            borderRadius: '4px',
            margin: '4px 0'
          }}
        >
          <span>{toast.message}</span>
          <button onClick={() => handleCloseClick(toast.id)}>X</button>
        </div>
      ))}
    </div>
  );
};

export { ToastList };
