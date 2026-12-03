import React, { useState, useEffect, useRef } from 'react';

// Tricky edge cases:
// - What if durationMs is less than 0? Should we ignore it or treat it as 0?
// - What if toasts is not an array or contains invalid objects?
// - What if onDismiss is not a function?
// - What if there are duplicate toast ids?

// Boundary inputs:
// - toasts array can be empty
// - toasts can contain objects with id, message, and optional durationMs
// - durationMs can be 0, positive number, or negative number
// - onDismiss can be called with a string (toast id)

// Cleanup requirements:
// - Clear timeouts when the component unmounts
// - Clear timeouts when a toast is dismissed

export const ToastList: React.FC<{
  toasts: { id: string; message: string; durationMs?: number }[];
  onDismiss: (id: string) => void;
  defaultDurationMs?: number;
}> = ({ toasts, onDismiss, defaultDurationMs = 4000 }) => {
  const [toastStates, setToastStates] = useState<{ [id: string]: { timeoutId: number; remainingTime: number } }>({});

  useEffect(() => {
    const updateToast = (id: string, durationMs: number) => {
      const timeoutId = setTimeout(() => {
        onDismiss(id);
      }, durationMs);
      setToastStates(prev => ({ ...prev, [id]: { timeoutId, remainingTime: durationMs } }));
    };

    toasts.forEach(({ id, durationMs = defaultDurationMs }) => {
      if (durationMs === 0) {
        return;
      }
      if (!toastStates[id]) {
        updateToast(id, durationMs);
      } else {
        // Reset the timeout if the toast already exists
        clearTimeout(toastStates[id].timeoutId);
        updateToast(id, durationMs);
      }
    });

    return () => {
      toasts.forEach(({ id }) => {
        if (toastStates[id]) {
          clearTimeout(toastStates[id].timeoutId);
        }
      });
    };
  }, [toasts, onDismiss, defaultDurationMs, toastStates]);

  const handleMouseEnter = (id: string) => {
    if (toastStates[id] && toastStates[id].remainingTime > 0) {
      clearTimeout(toastStates[id].timeoutId);
    }
  };

  const handleMouseLeave = (id: string) => {
    if (toastStates[id] && toastStates[id].remainingTime > 0) {
      const newTimeoutId = setTimeout(() => {
        onDismiss(id);
      }, toastStates[id].remainingTime);
      setToastStates(prev => ({ ...prev, [id]: { ...prev[id], timeoutId: newTimeoutId } }));
    }
  };

  const handleDismiss = (id: string) => {
    onDismiss(id);
    if (toastStates[id]) {
      clearTimeout(toastStates[id].timeoutId);
    }
    setToastStates(prev => {
      const newStates = { ...prev };
      delete newStates[id];
      return newStates;
    });
  };

  return (
    <div>
      {toasts.map(({ id, message, durationMs = defaultDurationMs }) => (
        <div
          key={id}
          onMouseEnter={() => handleMouseEnter(id)}
          onMouseLeave={() => handleMouseLeave(id)}
        >
          {message}
          <button onClick={() => handleDismiss(id)}>Close</button>
        </div>
      ))}
    </div>
  );
};
