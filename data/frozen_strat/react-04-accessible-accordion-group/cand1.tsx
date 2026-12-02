import React, { useState, useEffect, useRef } from 'react';

interface AccordionItem {
  id: string;
  title: string;
  content: string;
}

interface AccordionGroupProps {
  items: AccordionItem[];
  allowMultiple?: boolean;
}

const AccordionGroup: React.FC<AccordionGroupProps> = ({ items, allowMultiple = false }) => {
  const [expandedIds, setExpandedIds] = useState<string[]>(allowMultiple ? items.map(item => item.id) : []);
  const [isUnmounting, setIsUnmounting] = useState(false);

  const handleItemClick = (id: string) => {
    if (allowMultiple) {
      if (expandedIds.includes(id)) {
        setExpandedIds(expandedIds.filter(item => item !== id));
      } else {
        setExpandedIds([...expandedIds, id]);
      }
    } else {
      setExpandedIds(expandedIds.includes(id) ? [] : [id]);
    }
  };

  useEffect(() => {
    return () => {
      setIsUnmounting(true);
    };
  }, []);

  return (
    <div>
      {items.map(item => (
        <div key={item.id} id={item.id}>
          <button
            aria-expanded={expandedIds.includes(item.id)}
            aria-controls={item.id}
            onClick={() => handleItemClick(item.id)}
          >
            {item.title}
          </button>
          {expandedIds.includes(item.id) && (
            <div id={item.id} aria-labelledby={item.id}>
              {item.content}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export { AccordionGroup };
