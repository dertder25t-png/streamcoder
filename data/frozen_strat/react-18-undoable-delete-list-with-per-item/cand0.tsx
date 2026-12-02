import React, { useState, useEffect, useRef } from 'react';

interface Item {
  id: string;
  label: string;
}

interface DeferredActionListProps {
  items: Item[];
  onCommitDelete: (id: string) => void;
  graceMs?: number;
}

const DeferredActionList: React.FC<DeferredActionListProps> = ({ items, onCommitDelete, graceMs = 3000 }) => {
  const [pendingItems, setPendingItems] = useState<{ id: string; timer: NodeJS.Timeout }[]>([]);
  const onCommitDeleteRef = useRef(onCommitDelete);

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
    clearTimeout(pendingItems.find(item => item.id === id)!.timer);
  };

  return (
    <ul>
      {items.map(item => (
        <li key={item.id}>
          {pendingItems.some(pendingItem => pendingItem.id === item.id) ? (
            <span>
              Deleting...
              <button onClick={() => handleUndo(item.id)} aria-label={`Undo Delete ${item.label}`}>
                Undo
              </button>
            </span>
          ) : (
            <button onClick={() => handleDelete(item.id)} aria-label={`Delete ${item.label}`}>
              Delete
            </button>
          )}
          {item.label}
        </li>
      ))}
    </ul>
  );
};

export { DeferredActionList };
