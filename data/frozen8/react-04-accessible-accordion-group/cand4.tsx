import React, { useState, useRef } from 'react';

interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
}

interface AccordionGroupProps {
  items: AccordionItem[];
  allowMultiple?: boolean;
}

const AccordionGroup: React.FC<AccordionGroupProps> = ({ items, allowMultiple = false }) => {
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const accordionRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({});

  const handleToggle = (id: string) => {
    if (allowMultiple) {
      if (expandedIds.includes(id)) {
        setExpandedIds(expandedIds.filter((expandedId) => expandedId !== id));
      } else {
        setExpandedIds([...expandedIds, id]);
      }
    } else {
      setExpandedIds(expandedIds.includes(id) ? [] : [id]);
    }
  };

  return (
    <div>
      {items.map((item) => (
        <div key={item.id} ref={(el) => (accordionRefs.current[item.id] = el)}>
          <button
            aria-expanded={expandedIds.includes(item.id) ? 'true' : 'false'}
            aria-controls={item.id}
            onClick={() => handleToggle(item.id)}
          >
            {item.title}
          </button>
          <div
            id={item.id}
            hidden={!expandedIds.includes(item.id)}
            aria-labelledby={item.id}
            role="region"
          >
            {item.content}
          </div>
        </div>
      ))}
    </div>
  );
};

export { AccordionGroup, AccordionItem };
