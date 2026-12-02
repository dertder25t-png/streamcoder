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
  return (
    <li>
      <span>{item.label}</span>
      <input
        aria-label="Draft comment"
        value={item.draft}
        onChange={(e) => handleDraftChange(e, item.id)}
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

const PriorityQueueList = ({ items }: { items: Item[] }) => {
  const [list, setList] = useState(items);

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= list.length) return;
    const next = [...list];
    [next[index], next[target]] = [next[target], next[index]];
    setList(next);
  };

  const handleDraftChange = (event: React.ChangeEvent<HTMLInputElement>, id: string) => {
    setList(
      list.map((item) =>
        item.id === id ? { ...item, draft: event.target.value } : item
      )
    );
  };

  const deleteItem = (id: string) => {
    setList(list.filter((item) => item.id !== id));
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
          onDelete={() => deleteItem(item.id)}
        />
      ))}
    </ul>
  );
};

export { PriorityQueueList };
