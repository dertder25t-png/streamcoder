import React, { useState, useEffect, useRef } from 'react';

// Trickiest edge cases:
// - Ensuring the timer is cleared when the component unmounts or the items change.
// - Handling the case where onCommitDelete changes during the grace period.
// - Ensuring the undo functionality works correctly for each item independently.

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
      setPendingItems(prev => prev.filter(item => item.id !== id));
    }, graceMs);
    setPendingItems(prev => [...prev, { id, timer }]);
  };

  const handleUndo = (id: string) => {
    const itemIndex = pendingItems.findIndex(item => item.id === id);
    if (itemIndex !== -1) {
      clearTimeout(pendingItems[itemIndex].timer);
      setPendingItems(prev => prev.filter((_, index) => index !== itemIndex));
    }
  };

  return (
    <ul>
      {items.map(item => (
        <li key={item.id}>
          {pendingItems.some(pendingItem => pendingItem.id === item.id) ? (
            <span>Deleting... <button onClick={() => handleUndo(item.id)}>Undo</button></span>
          ) : (
            <button onClick={() => handleDelete(item.id)} aria-label={`Delete ${item.label}`}>
              Delete {item.label}
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
