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
  const [toastState, setToastState] = useState<{ id: string; timeoutId: NodeJS.Timeout | null; durationMs: number }[]>([]);

  useEffect(() => {
    toasts.forEach(toast => {
      if (!toastState.some(state => state.id === toast.id)) {
        const durationMs = toast.durationMs ?? defaultDurationMs;
        const timeoutId = durationMs > 0 ? setTimeout(() => onDismiss(toast.id), durationMs) : null;
        setToastState(prevState => [...prevState, { id: toast.id, timeoutId, durationMs }]);
      }
    });

    return () => {
      toastState.forEach(state => clearTimeout(state.timeoutId as NodeJS.Timeout));
    };
  }, [toasts, onDismiss, defaultDurationMs, toastState]);

  const handleMouseEnter = (id: string) => {
    setToastState(prevState =>
      prevState.map(state =>
        state.id === id ? { ...state, timeoutId: null } : state
      )
    );
  };

  const handleMouseLeave = (id: string) => {
    const toast = toastState.find(state => state.id === id);
    if (toast && toast.durationMs > 0) {
      const timeoutId = setTimeout(() => onDismiss(id), toast.durationMs);
      setToastState(prevState =>
        prevState.map(state =>
          state.id === id ? { ...state, timeoutId } : state
        )
      );
    }
  };

  const handleDismiss = (id: string) => {
    onDismiss(id);
    setToastState(prevState =>
      prevState.filter(state => state.id !== id)
    );
  };

  return (
    <div>
      {toastState.map(({ id, message, durationMs }) => (
        <div
          key={id}
          onMouseEnter={() => handleMouseEnter(id)}
          onMouseLeave={() => handleMouseLeave(id)}
          style={{
            position: 'relative',
            marginBottom: '10px',
            padding: '10px',
            border: '1px solid #ccc',
            borderRadius: '5px',
            backgroundColor: '#fff',
            transition: 'opacity 0.3s',
            opacity: durationMs === 0 ? 1 : 1 - (Date.now() - (toastState.find(state => state.id === id)?.timeoutId as NodeJS.Timeout).refinedAt!) / durationMs,
          }}
        >
          <p>{message}</p>
          <button
            onClick={() => handleDismiss(id)}
            style={{
              position: 'absolute',
              top: '5px',
              right: '5px',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
};

export { ToastList };
