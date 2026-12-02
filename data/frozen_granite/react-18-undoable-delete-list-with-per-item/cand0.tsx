import * as React from 'react';

type Item = {
  id: string;
  label: string;
};

type DeferredActionListProps = {
  items: Item[];
  onCommitDelete: (id: string) => void;
  graceMs?: number;
};

type PendingItemState = {
  id: string;
  label: string;
  timerId: NodeJS.Timeout | null;
};

function DeferredActionList({
  items,
  onCommitDelete,
  graceMs = 3000,
}: DeferredActionListProps) {
  const [pendingItems, setPendingItems] = React.useState<PendingItemState[]>([]);

  // Store the current onCommitDelete reference; re-use latest if it changes.
  const currentOnCommitDeleteRef = React.useRef<((id: string) => void) | null>(null);

  React.useEffect(() => {
    currentOnCommitDeleteRef.current = onCommitDelete;
  }, [onCommitDelete]);

  // Cleanup function runs on unmount or when items change
  React.useEffect(() => {
    return () => {
      cancelPendingTimers(pendingItems);
    };
  }, [pendingItems]);

  const cancelPendingTimers = (states: PendingItemState[]) => {
    states.forEach(state => {
      if (state.timerId !== null) {
        clearTimeout(state.timerId);
        state.timerId = null;
      }
    });
  };

  const commitDelete = (id: string) => {
    const onCommitDelete = currentOnCommitDeleteRef.current;
    if (onCommitDelete) {
      onCommitDelete(id);
    }
  };

  const handleDeleteClick = (id: string, label: string) => {
    // Cancel any existing pending entry for this item (if it already started)
    setPendingItems(prev => {
      const filtered = prev.filter(p => p.id !== id);
      if (filtered.length !== prev.length) {
        // Cancel the timer for the item being deleted
        const existing = prev.find(p => p.id === id);
        if (existing.timerId !== null) {
          clearTimeout(existing.timerId);
          existing.timerId = null;
        }
      }
      return filtered;
    });

    // Schedule the grace period for this item
    const timerId = setTimeout(() => {
      // After graceMs, commit the deletion
      commitDelete(id);
    }, graceMs);

    setPendingItems(prev => [
      ...prev.filter(p => p.id !== id), // remove any previous pending
      { id, label, timerId },
    ]);
  };

  const handleUndoClick = (id: string) => {
    setPendingItems(prev => {
      const pending = prev.find(p => p.id === id);
      if (pending && pending.timerId !== null) {
        clearTimeout(pending.timerId);
        pending.timerId = null;
        // Remove from pending; item is restored
        return prev.filter(p => p.id !== id);
      }
      return prev;
    });
  };

  // Render logic
  return (
    <ul>
      {items.map(item => {
        const pending = pendingItems.find(p => p.id === item.id);
        if (pending && pending.timerId !== null) {
          // Show "Deleting..." text and Undo button
          return (
            <li key={item.id}>
              <span>{item.label} – Deleting...</span>
              <button
                aria-label={`Undo ${item.label}`}
                onClick={() => handleUndoClick(item.id)}
              >
                Undo
              </button>
            </li>
          );
        }

        // Normal item with Delete button
        return (
          <li key={item.id}>
            <button
              aria-label={`Delete ${item.label}`}
              onClick={() => handleDeleteClick(item.id, item.label)}
            >
              Delete
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export { DeferredActionList };
