import React, { useState, useEffect, useRef } from 'react';

interface Item {
  id: string;
  title: string;
  content: React.ReactNode;
}

interface AccordionGroupProps {
  items: Item[];
  allowMultiple?: boolean;
}

const AccordionGroup: React.FC<AccordionGroupProps> = ({ items, allowMultiple = false }) => {
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const prevItemsRef = useRef<Item[]>(items);

  useEffect(() => {
    if (items !== prevItemsRef.current) {
      prevItemsRef.current = items;
      if (!allowMultiple) {
        setExpandedIds([]);
      }
    }
  }, [items, allowMultiple]);

  const handleToggle = (id: string) => {
    if (!allowMultiple) {
      setExpandedIds([id]);
    } else {
      setExpandedIds(prevExpandedIds => {
        if (prevExpandedIds.includes(id)) {
          return prevExpandedIds.filter(expandedId => expandedId !== id);
        } else {
          return [...prevExpandedIds, id];
        }
      });
    }
  };

  return (
    <div>
      {items.map(item => (
        <div key={item.id}>
          <button
            type="button"
            onClick={() => handleToggle(item.id)}
            aria-expanded={expandedIds.includes(item.id)}
            aria-controls={item.id}
          >
            {item.title}
          </button>
          <div
            id={item.id}
            hidden={!expandedIds.includes(item.id)}
            role="region"
            aria-labelledby={item.id}
          >
            {item.content}
          </div>
        </div>
      ))}
    </div>
  );
};

export { AccordionGroup };
