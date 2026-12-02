import React, { useState, useRef } from 'react';

interface AccordionItem {
  id: string;
  title: string;
  content: string;
}

export const AccordionGroup = ({
  items,
  allowMultiple = false,
}: {
  items: AccordionItem[];
  allowMultiple?: boolean;
}) => {
  const [expandedIds, setExpandedIds] = useState<string[]>([]);

  const handleToggle = (id: string) => {
    if (allowMultiple) {
      setExpandedIds(prev =>
        prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
      );
    } else {
      setExpandedIds(prev =>
        prev.includes(id) ? [] : [id]
      );
    }
  };

  return (
    <div>
      {items.map(item => (
        <div key={item.id} id={item.id}>
          <button
            aria-expanded={expandedIds.includes(item.id)}
            aria-controls={item.id}
            onClick={() => handleToggle(item.id)}
          >
            {item.title}
          </button>
          {expandedIds.includes(item.id) && (
            <div>
              <p>{item.content}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
