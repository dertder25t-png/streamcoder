import React, { useState, useEffect } from 'react';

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

  useEffect(() => {
    if (!allowMultiple && expandedIds.length > 1) {
      setExpandedIds([expandedIds[0]]);
    }
  }, [allowMultiple, expandedIds]);

  const toggleItem = (id: string) => {
    if (allowMultiple) {
      setExpandedIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    } else {
      setExpandedIds((prev) => (prev.includes(id) ? [] : [id]));
    }
  };

  return (
    <div>
      {items.map((item) => (
        <div key={item.id} className="accordion">
          <button
            onClick={() => toggleItem(item.id)}
            aria-expanded={expandedIds.includes(item.id)}
            aria-controls={item.id}
            className="accordion-header"
          >
            {item.title}
          </button>
          <div
            id={item.id}
            className={`accordion-content ${expandedIds.includes(item.id) ? 'expanded' : ''}`}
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
