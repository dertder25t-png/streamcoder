import React, { useState, useEffect, useRef } from 'react';

type Item = { id: string; label: string };

interface DeferredActionListProps {
  items: Item[];
  onCommitDelete: (id: string) => void;
  graceMs?: number;
}

const DeferredActionList: React.FC<DeferredActionListProps> = ({ items, onCommitDelete, graceMs = 3000 }) => {
  const [pendingDeletions, setPendingDeletions] = useState<{ [id: string]: NodeJS.Timeout | null }>({});
  const onCommitDeleteRef = useRef(onCommitDelete);

  useEffect(() => {
    onCommitDeleteRef.current = onCommitDelete;
  }, [onCommitDelete]);

  useEffect(() => {
    return () => {
      for (const id in pendingDeletions) {
        if (pendingDeletions[id]) {
          clearTimeout(pendingDeletions[id]);
        }
      }
    };
  }, [pendingDeletions]);

  const handleDelete = (id: string) => {
    if (pendingDeletions[id]) {
      clearTimeout(pendingDeletions[id]);
    }

    const timer = setTimeout(() => {
      onCommitDeleteRef.current(id);
      setPendingDeletions((prev) => {
        const newPendingDeletions = { ...prev };
        delete newPendingDeletions[id];
        return newPendingDeletions;
      });
    }, graceMs);

    setPendingDeletions((prev) => ({ ...prev, [id]: timer }));
  };

  const handleUndo = (id: string) => {
    if (pendingDeletions[id]) {
      clearTimeout(pendingDeletions[id]);
      setPendingDeletions((prev) => {
        const newPendingDeletions = { ...prev };
        delete newPendingDeletions[id];
        return newPendingDeletions;
      });
    }
  };

  return (
    <div>
      {items.map((item) => (
        <div key={item.id}>
          <button
            onClick={() => handleDelete(item.id)}
            aria-label={`Delete ${item.label}`}
          >
            {pendingDeletions[item.id] ? 'Undo' : 'Delete'}
          </button>
          {pendingDeletions[item.id] && (
            <span>Deleting...</span>
          )}
        </div>
      ))}
    </div>
  );
};

export { DeferredActionList };
