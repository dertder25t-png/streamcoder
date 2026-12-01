import React, { useState, useEffect, useRef } from 'react';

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
      setExpandedIds(prevIds => {
        return prevIds.includes(id) ? prevIds.filter(i => i !== id) : [...prevIds, id];
      });
    } else {
      setExpandedIds(prevIds => {
        return prevIds.includes(id) ? [] : [id];
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      toggleItem(id);
    }
  };

  const accordionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (accordionRef.current && !accordionRef.current.contains(event.target as Node)) {
        setExpandedIds([]);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div ref={accordionRef}>
      {items.map(item => (
        <div key={item.id} className="accordion-item">
          <button
            className={`accordion-header ${expandedIds.includes(item.id) ? 'expanded' : ''}`}
            aria-expanded={expandedIds.includes(item.id)}
            aria-controls={item.id}
            onClick={() => toggleItem(item.id)}
            onKeyDown={(e) => handleKeyDown(e, item.id)}
            tabIndex={0}
          >
            {item.title}
          </button>
          <div
            id={item.id}
            className="accordion-panel"
            hidden={!expandedIds.includes(item.id)}
          >
            {item.content}
          </div>
        </div>
      ))}
    </div>
  );
};

export { AccordionGroup };
