import React, { useState, useRef, useEffect } from 'react';

// Tricky edge cases:
// - Handling focus when panels open and close
// - Ensuring proper ARIA attributes for accessibility
// - Managing state when allowMultiple is false and true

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
  const panelRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  useEffect(() => {
    // Cleanup function to reset focus when panels close
    return () => {
      expandedIds.forEach(id => {
        const panel = panelRefs.current[id];
        if (panel) {
          panel.focus();
        }
      });
    };
  }, [expandedIds]);

  const togglePanel = (id: string) => {
    if (allowMultiple) {
      if (expandedIds.includes(id)) {
        setExpandedIds(expandedIds.filter(i => i !== id));
      } else {
        setExpandedIds([...expandedIds, id]);
      }
    } else {
      setExpandedIds(expandedIds.includes(id) ? [] : [id]);
    }
  };

  return (
    <div>
      {items.map(item => (
        <div key={item.id}>
          <button
            type="button"
            onClick={() => togglePanel(item.id)}
            aria-expanded={expandedIds.includes(item.id)}
            aria-controls={item.id}
            ref={el => (panelRefs.current[item.id] = el)}
          >
            {item.title}
          </button>
          <div
            id={item.id}
            hidden={!expandedIds.includes(item.id)}
            tabIndex={-1}
            ref={el => (panelRefs.current[item.id] = el)}
          >
            {item.content}
          </div>
        </div>
      ))}
    </div>
  );
};

export { AccordionGroup };
