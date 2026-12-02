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
  const [toastStates, setToastStates] = useState<{ id: string; remainingTime: number }[]>(toasts.map(t => ({ id: t.id, remainingTime: t.durationMs ?? defaultDurationMs })));

  const timers = useRef<{ [id: string]: NodeJS.Timeout | null }>({});

  useEffect(() => {
    toasts.forEach(toast => {
      if (!toastStates.some(ts => ts.id === toast.id)) {
        setToastStates([...toastStates, { id: toast.id, remainingTime: toast.durationMs ?? defaultDurationMs }]);
      }
    });

    return () => {
      Object.values(timers.current).forEach(timer => {
        if (timer) {
          clearTimeout(timer);
        }
      });
    };
  }, [toasts, toastStates, defaultDurationMs]);

  useEffect(() => {
    toastStates.forEach(({ id, remainingTime }) => {
      if (remainingTime > 0) {
        timers.current[id] = setTimeout(() => {
          onDismiss(id);
        }, remainingTime);
      } else if (remainingTime === 0) {
        timers.current[id] = null;
      }
    });

    return () => {
      Object.values(timers.current).forEach(timer => {
        if (timer) {
          clearTimeout(timer);
        }
      });
    };
  }, [toastStates, onDismiss]);

  const handleMouseEnter = (id: string) => {
    setToastStates(prevStates =>
      prevStates.map(state => (state.id === id ? { ...state, remainingTime: state.remainingTime } : state))
    );
  };

  const handleMouseLeave = (id: string) => {
    setToastStates(prevStates =>
      prevStates.map(state => (state.id === id ? { ...state, remainingTime: state.remainingTime } : state))
    );
  };

  const handleDismiss = (id: string) => {
    onDismiss(id);
    setToastStates(prevStates => prevStates.filter(state => state.id !== id));
  };

  return (
    <div>
      {toastStates.map(({ id, remainingTime }) => (
        <div
          key={id}
          onMouseEnter={() => handleMouseEnter(id)}
          onMouseLeave={() => handleMouseLeave(id)}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px', border: '1px solid #ccc', marginBottom: '8px' }}
        >
          <span>{toast.message}</span>
          <button onClick={() => handleDismiss(id)}>X</button>
        </div>
      ))}
    </div>
  );
};

export { ToastList };
