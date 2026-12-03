import React, { useState, useEffect, useRef } from 'react';

// Trickiest edge cases:
// - Staggered deletions: Each item should have its own timer.
// - Undo functionality: Needs to cancel the timer and revert the item's state.
// - Timer cancellation: On item removal or component unmount, timers should be cleared.
// - Callback updates: If onCommitDelete changes, the latest callback should be used.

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
  const latestOnCommitDelete = useRef(onCommitDelete);

  useEffect(() => {
    latestOnCommitDelete.current = onCommitDelete;
  }, [onCommitDelete]);

  useEffect(() => {
    return () => {
      pendingItems.forEach(({ timer }) => clearTimeout(timer));
    };
  }, [pendingItems]);

  const handleDelete = (id: string) => {
    const timer = setTimeout(() => {
      latestOnCommitDelete.current(id);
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
            <span>Deleting...</span>
          ) : (
            <button onClick={() => handleDelete(item.id)} aria-label={`Delete ${item.label}`}>
              Delete
            </button>
          )}
          {pendingItems.some(pendingItem => pendingItem.id === item.id) && (
            <button onClick={() => handleUndo(item.id)} aria-label={`Undo Delete ${item.label}`}>
              Undo
            </button>
          )}
        </li>
      ))}
    </ul>
  );
};

export { DeferredActionList };
