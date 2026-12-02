import React, { useState, useRef, ReactNode } from 'react';

export interface AccordionItem {
  id: string;
  title: string;
  content: ReactNode;
}

interface AccordionGroupProps {
  items: AccordionItem[];
  allowMultiple?: boolean;
}

const AccordionGroup: React.FC<AccordionGroupProps> = ({ items, allowMultiple = false }) => {
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Initialize refs for all items
  React.useEffect(() => {
    items.forEach(item => {
      triggerRefs.current[item.id] = null;
    });
  }, [items]);

  const toggleItem = (id: string) => {
    const item = items.find(it => it.id === id);
    if (!item) return;

    const currentlyOpen = openIds.has(id);
    if (allowMultiple) {
      if (currentlyOpen) {
        setOpenIds(prev => prev.delete(id) ? prev : prev);
      } else {
        setOpenIds(prev => prev.add(id) ? prev : prev);
      }
    } else {
      // Single open mode: close all others when opening this
      if (currentlyOpen) {
        setOpenIds(openIds.delete(id) ? openIds : openIds);
      } else {
        setOpenIds(prev => {
          // Remove all currently open except this
          const newSet = new Set(prev);
          [...prev].forEach(oid => {
            if (oid !== id) newSet.delete(oid);
          });
          newSet.add(id);
          return newSet;
        });
      }
    }
  };

  const handleToggleClick = (id: string) => {
    toggleItem(id);
  };

  return (
    <div role="region" aria-label="Accordion">
      {items.map(item => {
        const isOpen = openIds.has(item.id);
        const triggerElementRef = triggerRefs.current[item.id];
        return (
          <fieldset key={item.id} tabIndex={0} aria-owns={item.id} id={item.id + '-fieldset'}>
            <button
              type="button"
              ref={el => (triggerElementRef = el)}
              id={item.id + '-trigger'}
              aria-controls={item.id + '-panel'}
              aria-expanded={isOpen}
              onClick={handleToggleClick}
              className="accordion-trigger"
            >
              {item.title}
              {/* Add subtle chevron based on open state */}
              <span className="accordion-chevron">{isOpen ? '▲' : '▾'}</span>
            </button>

            <div
              id={item.id + '-panel'}
              role="region"
              aria-labelledby={item.id + '-trigger'}
              hidden={!isOpen}
            >
              {item.content}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
};

export { AccordionGroup };
