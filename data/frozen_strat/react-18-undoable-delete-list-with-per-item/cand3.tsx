import React, { useState, useEffect, useRef } from 'react';

export interface DeferredActionListProps {
  items: { id: string; label: string }[];
  onCommitDelete: (id: string) => void;
  graceMs?: number;
}

export const DeferredActionList: React.FC<DeferredActionListProps> = ({ items, onCommitDelete, graceMs = 3000 }) => {
  const [pendingDeletes, setPendingDeletes] = useState<{ id: string; timer: NodeJS.Timeout }[]>([]);
  const deleteCallbacks = useRef<{ [id: string]: (id: string) => void }>({});

  useEffect(() => {
    return () => {
      pendingDeletes.forEach(({ timer }) => clearTimeout(timer));
    };
  }, [pendingDeletes]);

  const handleDeleteClick = (id: string) => {
    const timer = setTimeout(() => {
      deleteCallbacks.current[id](id);
      deleteCallbacks.current[id] = () => {}; // Clear reference to prevent stale calls
    }, graceMs);

    setPendingDeletes([...pendingDeletes, { id, timer }]);
    deleteCallbacks.current[id] = onCommitDelete;
  };

  const handleUndoClick = (id: string) => {
    const itemIndex = pendingDeletes.findIndex((item) => item.id === id);
    if (itemIndex !== -1) {
      clearTimeout(pendingDeletes[itemIndex].timer);
      setPendingDeletes(pendingDeletes.filter((_, index) => index !== itemIndex));
    }
  };

  return (
    <div>
      {items.map((item) => (
        <div key={item.id}>
          <button
            onClick={() => handleDeleteClick(item.id)}
            aria-label={`Delete ${item.label}`}
          >
            Delete {item.label}
          </button>
          {pendingDeletes.some((pending) => pending.id === item.id) && (
            <button onClick={() => handleUndoClick(item.id)} aria-label={`Undo delete of ${item.label}`}>
              Undo
            </button>
          )}
        </div>
      ))}
    </div>
  );
};
