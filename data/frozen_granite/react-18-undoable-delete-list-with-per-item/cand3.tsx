import React, { useState, useEffect, useRef, useCallback } from 'react';

interface Item {
  id: string;
  label: string;
}

interface DeferredActionListProps {
  items: Item[];
  onCommitDelete: (id: string) => void;
  graceMs?: number;
}

export function DeferredActionList({ items, onCommitDelete, graceMs = 3000 }: DeferredActionListProps) {
  const timerRef = useRef<Record<string, NodeJS.Timeout | null>>({});
  const deletingRef = useRef<Record<string, boolean>>({});
  const latestCallbackRef = useRef<(id: string) => void>(onCommitDelete);

  // Keep latest callback reference
  useEffect(() => {
    latestCallbackRef.current = onCommitDelete;
  }, [onCommitDelete]);

  // Cleanup on unmount or items change
  useEffect(() => {
    return () => {
      Object.values(timerRef.current).forEach(t => {
        if (t) clearTimeout(t);
      });
    };
  }, []);

  const handleDelete = useCallback(
    (id: string) => {
      if (deletingRef.current[id]) return;
      setDeleting(prev => ({ ...prev, [id]: true }));
      // Cancel any existing timer for this id
      if (timerRef.current[id]) {
        clearTimeout(timerRef.current[id]);
        delete timerRef.current[id];
      }
      const timer = setTimeout(() => {
        timerRef.current[id] = null;
        setDeleting(prev => {
          delete prev[id];
          return prev;
        });
        // Invoke latest callback
        latestCallbackRef.current(id);
      }, graceMs);
      timerRef.current[id] = timer;
    },
    [graceMs]
  );

  const handleUndo = useCallback(
    (id: string) => {
      setDeleting(prev => {
        delete prev[id];
        return prev;
      });
      if (timerRef.current[id]) {
        clearTimeout(timerRef.current[id]);
        delete timerRef.current[id];
      }
    },
    []
  );

  const deleting = deletingRef.current;
  const [deletingState, setDeletingState] = useState<Record<string, boolean>>({});

  // Sync internal ref with state for rendering
  useEffect(() => {
    setDeletingState(deleting);
  }, [deleting]);

  return (
    <div>
      {items.map(item => {
        if (deletingState[item.id]) {
          return (
            <div key={item.id}>
              <span>Deleting {item.label}...</span>
              <button
                aria-label={`Undo ${item.label}`}
                onClick={() => handleUndo(item.id)}
              >
                Undo
              </button>
            </div>
          );
        }
        return (
          <div key={item.id}>
            <button
              aria-label={`Delete ${item.label}`}
              onClick={() => handleDelete(item.id)}
            >
              Delete
            </button>
          </div>
        );
      })}
    </div>
  );
}
