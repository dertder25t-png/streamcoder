import React, { useEffect, useState, useRef } from 'react';

interface DeferredActionListProps {
  items: { id: string; label: string }[];
  onCommitDelete: (id: string) => void;
  graceMs?: number;
}

interface PendingDeletion {
  id: string;
  timer: NodeJS.Timeout;
}

export const DeferredActionList: React.FC<DeferredActionListProps> = ({
  items,
  onCommitDelete,
  graceMs = 3000,
}) => {
  const [pendingDeletions, setPendingDeletions] = useState<PendingDeletion[]>([]);
  const latestOnCommitDelete = useRef(onCommitDelete);

  useEffect(() => {
    latestOnCommitDelete.current = onCommitDelete;
  }, [onCommitDelete]);

  useEffect(() => {
    return () => {
      pendingDeletions.forEach(({ timer }) => clearTimeout(timer));
    };
  }, [pendingDeletions]);

  const handleDelete = (id: string) => {
    const timer = setTimeout(() => {
      latestOnCommitDelete.current(id);
      setPendingDeletions(prev => prev.filter(p => p.id !== id));
    }, graceMs);

    setPendingDeletions(prev => [...prev, { id, timer }]);
  };

  const handleUndo = (id: string) => {
    const deletion = pendingDeletions.find(p => p.id === id);
    if (deletion) {
      clearTimeout(deletion.timer);
      setPendingDeletions(prev => prev.filter(p => p.id !== id));
    }
  };

  return (
    <ul>
      {items.map(item => (
        <li key={item.id}>
          {pendingDeletions.some(p => p.id === item.id) ? (
            <span>Deleting...</span>
          ) : (
            <button onClick={() => handleDelete(item.id)}>
              Delete {item.label}
            </button>
          )}
          {pendingDeletions.some(p => p.id === item.id) && (
            <button onClick={() => handleUndo(item.id)}>
              Undo
            </button>
          )}
        </li>
      ))}
    </ul>
  );
};
