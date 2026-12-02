import * as React from 'react';

type Item = { id: string; label: string };

type DeleteButtonProps = {
  item: Item;
  onDelete?: () => void;
  isDeleting?: boolean;
  onDeleteUndo?: () => void;
};

function DeleteButton(props: DeleteButtonProps) {
  const { item, onDelete, isDeleting, onDeleteUndo } = props;

  if (isDeleting) {
    return (
      <div className="deletion-state">
        <span>Deleting...</span>
        {onDeleteUndo && (
          <button type="button" aria-label={`Undo ${item.label}`} onClick={onDeleteUndo}>
            Undo
          </button>
        )}
      </div>
    );
  }

  // Default accessible name starts with "Delete"
  const accessibleName = `Delete ${item.label}`;
  return (
    <button
      type="button"
      aria-label={accessibleName}
      onClick={() => onDelete?.()}
    >
      Delete {item.label}
    </button>
  );
}

interface DeferredActionListProps {
  items: Item[];
  onCommitDelete: (id: string) => void;
  graceMs?: number;
}

interface ItemRowState {
  id: string;
  isDeleting: boolean;
  deleteTimer?: NodeJS.Timeout;
}

export function DeferredActionList({ items, onCommitDelete, graceMs = 3000 }: DeferredActionListProps) {
  // Keep track of the latest onCommitDelete reference
  const latestOnCommitDeleteRef = React.useRef<(() => void) | undefined>(undefined);
  // Store per-item deletion state
  const itemStatesRef = React.useRef<Record<string, ItemRowState>>({});

  // Update latest onCommitDelete reference when it changes
  React.useEffect(() => {
    latestOnCommitDeleteRef.current = () => {
      // Only invoke if onCommitDelete is still the same as latest
      // (identity check via reference equality)
      if (latestOnCommitDeleteRef.current === undefined) {
        return;
      }
      // We don't store the original onCommitDelete directly; instead,
      // call the current onCommitDelete function when timer fires.
      // The effect below will set up the timer with the current onCommitDelete.
    };
  }, []);

  const commitDelete = React.useCallback(() => {
    const currentOnCommitDelete = onCommitDelete;
    latestOnCommitDeleteRef.current = currentOnCommitDelete;
    // Return a function that will be called after graceMs
    return () => {
      if (latestOnCommitDeleteRef.current !== undefined) {
        latestOnCommitDeleteRef.current();
      }
    };
  }, [onCommitDelete]);

  const handleDeleteClick = React.useCallback((id: string) => {
    const state = itemStatesRef.current[id];
    if (state.isDeleting) return; // already deleting

    // Cancel any existing timer for this item
    if (state.deleteTimer) {
      clearTimeout(state.deleteTimer);
    }

    // Mark as deleting
    itemStatesRef.current[id] = { ...state, isDeleting: true, deleteTimer: undefined };

    // Create a new timer
    const timer = setTimeout(() => {
      // Check if timer was cancelled via unmount/external removal
      const state = itemStatesRef.current[id];
      if (state.isDeleting && state.deleteTimer === undefined) {
        // Timer fired, commit deletion
        const commitFn = commitDelete();
        commitFn(); // calls latestOnCommitDeleteRef.current()
      }
    }, graceMs);

    // Store the timer reference
    itemStatesRef.current[id] = {
      ...state,
      isDeleting: true,
      deleteTimer: timer,
    };
  }, [commitDelete, graceMs]);

  const handleUndoClick = React.useCallback((id: string) => {
    const state = itemStatesRef.current[id];
    if (!state.isDeleting) return;

    // Cancel the timer
    if (state.deleteTimer) {
      clearTimeout(state.deleteTimer);
      state.deleteTimer = undefined;
    }

    // Mark as not deleting and restore Delete button
    itemStatesRef.current[id] = { ...state, isDeleting: false };
  }, []);

  // Cleanup effect to cancel pending timers on unmount or items change
  React.useEffect(() => {
    return () => {
      // Cancel all pending timers
      for (const id in itemStatesRef.current) {
        const state = itemStatesRef.current[id];
        if (state.deleteTimer) {
          clearTimeout(state.deleteTimer);
        }
      }
    };
  }, []);

  // Cleanup on items change
  React.useEffect(() => {
    // Cancel timers for items that no longer exist
    const currentIds = Object.keys(itemStatesRef.current);
    const existingIds = new Set(currentIds);
    const newIds = new Set(items.map(item => item.id));

    // Remove states for items no longer in items list
    for (const id of currentIds) {
      if (!newIds.has(id)) {
        if (itemStatesRef.current[id].deleteTimer) {
          clearTimeout(itemStatesRef.current[id].deleteTimer);
        }
        delete itemStatesRef.current[id];
      }
    }

    // Note: We do not cancel timers for items that are still present.
  }, [items]);

  // Render
  return (
    <div>
      {items.map(item => {
        const state = itemStatesRef.current[item.id] ?? { id: item.id, isDeleting: false };
        const deleteTimer = state.deleteTimer;

        return (
          <div key={item.id} className="item-row">
            <DeleteButton
              item={item}
              isDeleting={state.isDeleting}
              onDelete={() => handleDeleteClick(item.id)}
              onDeleteUndo={() => handleUndoClick(item.id)}
            />
            {state.isDeleting && <div className="deletion-state">Deleting...</div>}
          </div>
        );
      })}
    </div>
  );
}
