import { useState, useEffect, useRef } from 'react';

type Item = { id: string; label: string };

interface DeferredActionListProps {
  items: Item[];
  onCommitDelete: (id: string) => void;
  graceMs?: number;
}

const DeferredActionList = ({ items, onCommitDelete, graceMs = 3000 }: DeferredActionListProps) => {
  const [pendingDeletions, setPendingDeletions] = useState<{ id: string; timeoutId: NodeJS.Timeout }[]>([]);
  const [itemActions, setItemActions] = useState<{ [key: string]: 'delete' | 'undo' }>({});

  useEffect(() => {
    return () => {
      pendingDeletions.forEach(({ timeoutId }) => clearTimeout(timeoutId));
    };
  }, [pendingDeletions]);

  const handleDeleteClick = (id: string) => {
    const timeoutId = setTimeout(() => {
      onCommitDelete(id);
    }, graceMs);

    setPendingDeletions([...pendingDeletions, { id, timeoutId }]);
    setItemActions({ ...itemActions, [id]: 'delete' });
  };

  const handleUndoClick = (id: string) => {
    clearTimeout(pendingDeletions.find((pd) => pd.id === id)!.timeoutId);
    setPendingDeletions(pendingDeletions.filter((pd) => pd.id !== id));
    setItemActions({ ...itemActions, [id]: 'undo' });
  };

  return (
    <div>
      {items.map((item) => (
        <div key={item.id}>
          {itemActions[item.id] === 'delete' ? (
            <div>
              Deleting...
              <button
                onClick={() => handleUndoClick(item.id)}
                aria-label={`Undo delete ${item.label}`}
              >
                Undo
              </button>
            </div>
          ) : (
            <button
              onClick={() => handleDeleteClick(item.id)}
              aria-label={`Delete ${item.label}`}
            >
              Delete
            </button>
          )}
        </div>
      ))}
    </div>
  );
};

export { DeferredActionList };
