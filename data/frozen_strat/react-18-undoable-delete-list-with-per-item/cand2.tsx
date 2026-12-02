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
  const [pendingItems, setPendingItems] = useState<{ [id: string]: number }>({});
  const [itemRefs, setItemRefs] = useState<{ [id: string]: React.RefObject<HTMLButtonElement> }>({});

  useEffect(() => {
    return () => {
      for (const id in pendingItems) {
        clearTimeout(pendingItems[id]);
      }
    };
  }, [pendingItems]);

  const handleDeleteClick = (id: string) => {
    if (itemRefs[id].current) {
      itemRefs[id].current.textContent = 'Deleting...';
    }
    const timer = setTimeout(() => {
      if (itemRefs[id].current) {
        itemRefs[id].current.textContent = 'Delete';
      }
      onCommitDelete(id);
    }, graceMs);
    setPendingItems({ ...pendingItems, [id]: timer });
  };

  const handleUndoClick = (id: string) => {
    if (itemRefs[id].current) {
      itemRefs[id].current.textContent = 'Delete';
    }
    clearTimeout(pendingItems[id]);
    setPendingItems((prev) => {
      const newPendingItems = { ...prev };
      delete newPendingItems[id];
      return newPendingItems;
    });
  };

  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          {item.label}
          <button
            ref={React.useRef<HTMLButtonElement>(null)}
            onClick={() => handleDeleteClick(item.id)}
            aria-label={`Delete ${item.label}`}
          >
            Delete
          </button>
          {pendingItems[item.id] && (
            <button
              onClick={() => handleUndoClick(item.id)}
              aria-label={`Undo delete for ${item.label}`}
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
