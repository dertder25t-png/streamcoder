import React, { useState, useRef, useEffect, useCallback } from 'react';

type Item = {
  id: string;
  label: string;
};

type DeleteButtonProps = {
  item: Item;
  onDelete: () => void;
};

function DeleteButton({ item, onDelete }: DeleteButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const nameRef = useRef<string>('Delete ' + item.label);

  // Ensure accessible name starts with "Delete"
  useEffect(() => {
    if (buttonRef.current) {
      buttonRef.current.setAttribute('aria-label', nameRef.current);
    }
  }, []);

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onDelete}
      aria-label={nameRef.current}
    >
      Delete {item.label}
    </button>
  );
}

type UndoButtonProps = {
  item: Item;
  onUndo: () => void;
};

function UndoButton({ item, onUndo }: UndoButtonProps) {
  return (
    <button type="button" onClick={onUndo} aria-label="Undo">
      Undo
    </button>
  );
}

interface DeferredActionListProps {
  items: Item[];
  onCommitDelete: (id: string) => void;
  graceMs?: number;
}

export function DeferredActionList({
  items,
  onCommitDelete,
  graceMs = 3000,
}: DeferredActionListProps) {
  const [pending, setPending] = useState<Record<string, boolean>>({});
  const timerRefs = useRef<Record<string, NodeJS.Timeout>>({});
  const onCommitDeleteRef = useRef<any>(onCommitDelete);
  const mountedRef = useRef<boolean>(true);

  // Update ref when onCommitDelete changes
  useEffect(() => {
    onCommitDeleteRef.current = onCommitDelete;
    return () => {
      mountedRef.current = false;
    };
  }, [onCommitDelete]);

  const commitTimer = useCallback(
    (id: string) => {
      if (!mountedRef.current) return;
      const now = Date.now();
      const timer = setTimeout(() => {
        if (!mountedRef.current || !pending[id]) return;
        setPending(prev => {
          const newPending = { ...prev };
          delete newPending[id];
          return newPending;
        });
        onCommitDeleteRef.current(id);
      }, graceMs);

      timerRefs.current[id] = timer;
      return timer;
    },
    [graceMs, pending]
  );

  const cancelTimer = useCallback((id: string) => {
    if (timerRefs.current[id]) {
      clearTimeout(timerRefs.current[id]);
      delete timerRefs.current[id];
      setPending(prev => ({ ...prev, [id]: false }));
    }
  }, []);

  const handleDelete = useCallback(
    (id: string) => {
      setPending(prev => ({ ...prev, [id]: true }));
      const timer = commitTimer(id);
      return () => {
        cancelTimer(id);
      };
    },
    [commitTimer, cancelTimer]
  );

  const handleUndo = useCallback(
    (id: string) => {
      cancelTimer(id);
    },
    [cancelTimer]
  );

  useEffect(() => {
    // Cleanup all timers on unmount or items change
    const ids = Object.keys(timerRefs.current);
    ids.forEach(id => clearTimeout(timerRefs.current[id]));
    timerRefs.current = {};
  }, [items]);

  return (
    <div>
      {items.map(item => {
        const isPending = pending[item.id] ?? false;
        if (isPending) {
          return (
            <div key={item.id}>
              <span>Deleting...</span>
              <UndoButton
                item={item}
                onUndo={handleUndo.bind(null, item.id)}
              />
            </div>
        } else {
          return (
            <div key={item.id}>
              <DeleteButton item={item} onDelete={handleDelete.bind(null, item.id)} />
            </div>
          );
        }
      })}
    </div>
  );
}
