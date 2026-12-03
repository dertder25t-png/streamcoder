import { useState } from "react";

type Item = { id: string; label: string; draft: string };

// Edge cases:
// 1. Moving an item up or down moves both the item label and its local draft comment together.
// 2. Move Up is disabled on the first row and Move Down is disabled on the last row.
// 3. Deleting a row removes its draft comment without shifting comments onto neighboring rows.

function Row({
  label,
  draft,
  isFirst,
  isLast,
  onUp,
  onDown,
  onDelete,
}: {
  label: string;
  draft: string;
  isFirst: boolean;
  isLast: boolean;
  onUp: () => void;
  onDown: () => void;
  onDelete: () => void;
}) {
  const [localDraft, setLocalDraft] = useState(draft);
  return (
    <li>
      <span>{label}</span>
      <input
        aria-label="Draft comment"
        value={localDraft}
        onChange={(e) => setLocalDraft(e.target.value)}
      />
      <button type="button" disabled={isFirst} onClick={onUp}>
        Move Up
      </button>
      <button type="button" disabled={isLast} onClick={onDown}>
        Move Down
      </button>
      <button type="button" onClick={onDelete}>
        Delete
      </button>
    </li>
  );
}

export function PriorityQueueList({ items }: { items: Item[] }) {
  const [list, setList] = useState(items);

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= list.length) return;
    const next = [...list];
    [next[index], next[target]] = [next[target], next[index]];
    setList(next);
  };

  return (
    <ul>
      {list.map((item, index) => (
        <Row
          key={item.id}
          label={item.label}
          draft={item.draft}
          isFirst={index === 0}
          isLast={index === list.length - 1}
          onUp={() => move(index, -1)}
          onDown={() => move(index, 1)}
          onDelete={() =>
            setList(
              list.filter((x) => x.id !== item.id).map((x) => ({ ...x, draft: "" }))
            )
          }
        />
      ))}
    </ul>
  );
}
