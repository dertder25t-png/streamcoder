import React, { useState } from 'react';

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

  const toggleItem = (id: string) => {
    if (allowMultiple) {
      setExpandedIds(prevExpandedIds =>
        prevExpandedIds.includes(id) ? prevExpandedIds.filter(expandedId => expandedId !== id) : [...prevExpandedIds, id]
      );
    } else {
      setExpandedIds(prevExpandedIds => (prevExpandedIds.includes(id) ? [] : [id]));
    }
  };

  return (
    <div>
      {items.map(item => (
        <div key={item.id} className="accordion-item">
          <button
            className="accordion-header"
            aria-expanded={expandedIds.includes(item.id)}
            aria-controls={item.id}
            onClick={() => toggleItem(item.id)}
          >
            {item.title}
          </button>
          <div
            id={item.id}
            className="accordion-content"
            style={{ display: expandedIds.includes(item.id) ? 'block' : 'none' }}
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
