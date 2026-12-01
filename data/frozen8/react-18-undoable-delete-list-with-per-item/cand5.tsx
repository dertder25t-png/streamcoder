import React, { useState, useRef, useEffect } from 'react';

type Item = {
  id: string;
  label: string;
};

type DeferredActionListProps = {
  items: Item[];
  onCommitDelete: (id: string) => void;
  graceMs?: number;
};

type PendingItem = {
  id: string;
  timerId: NodeJS.Timeout | null;
};

const DeferredActionList: React.FC<DeferredActionListProps> = ({ items, onCommitDelete, graceMs = 3000 }) => {
  const [pendingItems, setPendingItems] = useState<PendingItem[]>([]);
  const latestOnCommitDelete = useRef(onCommitDelete);

  useEffect(() => {
    latestOnCommitDelete.current = onCommitDelete;
  }, [onCommitDelete]);

  useEffect(() => {
    return () => {
      pendingItems.forEach(item => clearTimeout(item.timerId));
    };
  }, [pendingItems]);

  const startGracePeriod = (id: string) => {
    const timerId = setTimeout(() => {
      latestOnCommitDelete.current(id);
      setPendingItems(prev => prev.filter(item => item.id !== id));
    }, graceMs);

    setPendingItems(prev => [...prev, { id, timerId }]);
  };

  const cancelGracePeriod = (id: string) => {
    const item = pendingItems.find(item => item.id === id);
    if (item) {
      clearTimeout(item.timerId);
      setPendingItems(prev => prev.filter(item => item.id !== id));
    }
  };

  return (
    <div>
      {items.map(item => (
        <div key={item.id}>
          <button
            onClick={() => startGracePeriod(item.id)}
            aria-label={`Delete ${item.label}`}
          >
            Delete {item.label}
          </button>
          {pendingItems.some(pendingItem => pendingItem.id === item.id) && (
            <button
              onClick={() => cancelGracePeriod(item.id)}
              aria-label={`Undo Delete ${item.label}`}
            >
              Undo
            </button>
          )}
        </div>
      ))}
    </div>
  );
};

export { DeferredActionList };
