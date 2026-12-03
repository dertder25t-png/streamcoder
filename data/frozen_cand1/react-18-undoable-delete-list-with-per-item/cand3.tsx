import React, { useState, useEffect, useRef } from 'react';

interface Item {
  id: string;
  label: string;
}

interface Props {
  items: Item[];
  onCommitDelete: (id: string) => void;
  graceMs?: number;
}

const DeferredActionList: React.FC<Props> = ({ items, onCommitDelete, graceMs = 3000 }) => {
  const [pendingItems, setPendingItems] = useState<{ id: string; timer: NodeJS.Timeout }[]>([]);
  const latestOnCommitDelete = useRef(onCommitDelete);

  // Trickiest edge cases:
  // - Timer cancellation when item is removed from list or component unmounts
  // - Staggered deletions with independent timers
  // - Updating onCommitDelete should not affect running timers
  // - Error handling in case onCommitDelete throws

  useEffect(() => {
    latestOnCommitDelete.current = onCommitDelete;
  }, [onCommitDelete]);

  useEffect(() => {
    return () => {
      pendingItems.forEach(({ timer }) => clearTimeout(timer));
    };
  }, [pendingItems]);

  const startDeletion = (id: string) => {
    const timer = setTimeout(() => {
      latestOnCommitDelete.current(id);
    }, graceMs);

    setPendingItems((prev) => [...prev, { id, timer }]);
  };

  const cancelDeletion = (id: string) => {
    const updatedPendingItems = pendingItems.filter((item) => item.id !== id);
    const indexToRemove = updatedPendingItems.findIndex((item) => item.id === id);
    if (indexToRemove !== -1) {
      clearTimeout(updatedPendingItems[indexToRemove].timer);
    }

    setPendingItems(updatedPendingItems);
  };

  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          <button
            onClick={() => startDeletion(item.id)}
            aria-label={`Delete ${item.label}`}
          >
            Delete
          </button>
          {pendingItems.some((pending) => pending.id === item.id) && (
            <button
              onClick={() => cancelDeletion(item.id)}
              aria-label={`Undo delete of ${item.label}`}
            >
              Undo
            </button>
          )}
        </li>
      ))}
    </ul>
  );
};

export { DeferredActionList };
