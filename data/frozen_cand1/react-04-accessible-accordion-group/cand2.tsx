import React, { useState, useEffect, useRef } from 'react';

// Tricky edge cases:
// - Ensure that only one item can be open at a time if allowMultiple is false.
// - Handle multiple items being open if allowMultiple is true.
// - Properly manage focus when opening or closing panels.
// - Ensure correct ARIA attributes on buttons and panels.

interface AccordionItem {
  id: string;
  title: React.ReactNode;
  content: React.ReactNode;
}

interface AccordionGroupProps {
  items: AccordionItem[];
  allowMultiple?: boolean;
}

const AccordionGroup: React.FC<AccordionGroupProps> = ({ items, allowMultiple = false }) => {
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const panelRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  useEffect(() => {
    if (!allowMultiple && expandedIds.length > 1) {
      setExpandedIds([expandedIds[0]]);
    }
  }, [allowMultiple, expandedIds]);

  const toggleItem = (id: string) => {
    if (allowMultiple) {
      if (expandedIds.includes(id)) {
        setExpandedIds(expandedIds.filter((item) => item !== id));
      } else {
        setExpandedIds([...expandedIds, id]);
      }
    } else {
      setExpandedIds(expandedIds.includes(id) ? [] : [id]);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, id: string) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleItem(id);
    }
  };

  return (
    <div>
      {items.map((item) => {
        const isOpen = allowMultiple ? expandedIds.includes(item.id) : expandedIds[0] === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={item.id}
              onClick={() => toggleItem(item.id)}
              onKeyDown={(e) => handleKeyDown(e, item.id)}
              tabIndex={0}
            >
              {item.title}
            </button>
            <div
              ref={(el) => (panelRefs.current[item.id] = el)}
              id={item.id}
              style={{ display: isOpen ? 'block' : 'none' }}
              aria-labelledby={item.id}
            >
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export { AccordionGroup };
