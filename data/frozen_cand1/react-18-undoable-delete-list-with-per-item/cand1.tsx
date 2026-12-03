import React, { useState, useEffect, useRef } from 'react';

interface DeferredActionListProps {
  items: { id: string; label: string }[];
  onCommitDelete: (id: string) => void;
  graceMs?: number;
}

const DeferredActionList: React.FC<DeferredActionListProps> = ({ items, onCommitDelete, graceMs = 3000 }) => {
  const [pendingItems, setPendingItems] = useState<{ id: string; timer: NodeJS.Timeout }[]>([]);
  const onCommitDeleteRef = useRef<(id: string) => void>(onCommitDelete);

  useEffect(() => {
    onCommitDeleteRef.current = onCommitDelete;
  }, [onCommitDelete]);

  useEffect(() => {
    return () => {
      pendingItems.forEach(({ timer }) => clearTimeout(timer));
    };
  }, [pendingItems]);

  const handleDelete = (id: string) => {
    const timer = setTimeout(() => {
      onCommitDeleteRef.current(id);
    }, graceMs);

    setPendingItems([...pendingItems, { id, timer }]);
  };

  const handleUndo = (id: string) => {
    const updatedPendingItems = pendingItems.filter(item => item.id !== id);
    setPendingItems(updatedPendingItems);

    updatedPendingItems.forEach(({ timer }) => clearTimeout(timer));
  };

  return (
    <ul>
      {items.map(item => (
        <li key={item.id}>
          {pendingItems.some(pendingItem => pendingItem.id === item.id) ? (
            <span>Deleting...</span>
          ) : (
            <button onClick={() => handleDelete(item.id)} aria-label={`Delete ${item.label}`}>
              Delete {item.label}
            </button>
          )}
          {pendingItems.some(pendingItem => pendingItem.id === item.id) && (
            <button onClick={() => handleUndo(item.id)} aria-label={`Undo delete of ${item.label}`}>
              Undo
            </button>
          )}
        </li>
      ))}
    </ul>
  );
};

export { DeferredActionList };
