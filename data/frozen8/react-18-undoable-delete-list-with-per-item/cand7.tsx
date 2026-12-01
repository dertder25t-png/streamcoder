import React, { useState, useEffect, useRef } from 'react';

type Item = { id: string; label: string };

interface DeferredActionListProps {
  items: Item[];
  onCommitDelete: (id: string) => void;
  graceMs?: number;
}

const DeferredActionList: React.FC<DeferredActionListProps> = ({ items, onCommitDelete, graceMs = 3000 }) => {
  const [pendingDeletions, setPendingDeletions] = useState<{ [id: string]: NodeJS.Timeout | null }>({});
  const latestOnCommitDelete = useRef(onCommitDelete);

  useEffect(() => {
    latestOnCommitDelete.current = onCommitDelete;
  }, [onCommitDelete]);

  const handleDeleteClick = (id: string) => {
    setPendingDeletions((prev) => ({
      ...prev,
      [id]: setTimeout(() => {
        if (latestOnCommitDelete.current) {
          latestOnCommitDelete.current(id);
        }
      }, graceMs),
    }));
  };

  const handleUndoClick = (id: string) => {
    const timer = pendingDeletions[id];
    if (timer) {
      clearTimeout(timer);
      setPendingDeletions((prev) => {
        const newPending = { ...prev };
        delete newPending[id];
        return newPending;
      });
    }
  };

  useEffect(() => {
    return () => {
      Object.values(pendingDeletions).forEach((timer) => {
        if (timer) {
          clearTimeout(timer);
        }
      });
    };
  }, [pendingDeletions]);

  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          <button onClick={() => handleDeleteClick(item.id)} aria-label={`Delete ${item.label}`}>
            Delete {item.label}
          </button>
          {pendingDeletions[item.id] && (
            <button onClick={() => handleUndoClick(item.id)} aria-label={`Undo deleting ${item.label}`}>
              Undo
            </button>
          )}
        </li>
      ))}
    </ul>
  );
};

export { DeferredActionList };
