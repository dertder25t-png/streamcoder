import { useState } from "react";

type Item = { id: string; label: string; draft: string };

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
  const [currentDraft, setCurrentDraft] = useState(draft);
  return (
    <li>
      <span>{label}</span>
      <input
        aria-label="Draft comment"
        value={currentDraft}
        onChange={(e) => setCurrentDraft(e.target.value)}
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
    next[index].draft = next[target].draft; // Move draft comment with the item
    next[target].draft = currentDraft; // Store the draft comment of the moved item
    setList(next);
  };

  const currentDraft = list.find((item, index) => index === 0)?.draft || "";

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
            setList(list.filter((x) => x.id !== item.id))
          }
        />
      ))}
    </ul>
  );
}
