// This component has several tricky edge cases to consider:
// 1. When moving items, the draft comments should stay with the item they're attached to.
// 2. Moving the first or last item should disable the Move Up and Move Down buttons, respectively.
// 3. Deleting an item should remove its draft comment without affecting the other items' draft comments.
// 4. The `key` prop for each item should be unique and stable across reorders.

import { useState } from "react";

type Item = { id: string; label: string; draft: string };

function Row({
  item,
  isFirst,
  isLast,
  onUp,
  onDown,
  onDelete,
}: {
  item: Item;
  isFirst: boolean;
  isLast: boolean;
  onUp: () => void;
  onDown: () => void;
  onDelete: () => void;
}) {
  const [draft, setDraft] = useState(item.draft);
  return (
    <li>
      <span>{item.label}</span>
      <input
        aria-label="Draft comment"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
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
    next[index].draft = list[index].draft; // Ensure draft stays with the moved item
    next[target].draft = list[target].draft;
    setList(next);
  };

  return (
    <ul>
      {list.map((item, index) => (
        <Row
          key={item.id}
          item={item}
          isFirst={index === 0}
          isLast={index === list.length - 1}
          onUp={() => move(index, -1)}
          onDown={() => move(index, 1)}
          onDelete={() => setList(list.filter((x) => x.id !== item.id))}
        />
      ))}
    </ul>
  );
}