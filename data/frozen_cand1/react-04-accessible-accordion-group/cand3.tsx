import React, { useState, useEffect, useRef } from 'react';

/**
 * AccordionGroup component to manage a group of accordion items.
 * @param items - Array of objects with id, title, and content properties.
 * @param allowMultiple - Boolean indicating if multiple items can be open at once.
 */
export function AccordionGroup({ items, allowMultiple = false }: { items: { id: string; title: string; content: string }[], allowMultiple: boolean }) {
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const accordionRefs = useRef<HTMLElement[]>([]);

  useEffect(() => {
    // Cleanup function to reset expanded states if allowMultiple is toggled
    return () => {
      if (!allowMultiple) {
        setExpandedIds([]);
      }
    };
  }, [allowMultiple]);

  const toggleAccordion = (id: string) => {
    if (allowMultiple) {
      // Toggle for multiple allowed
      if (expandedIds.includes(id)) {
        setExpandedIds(expandedIds.filter((item) => item !== id));
      } else {
        setExpandedIds([...expandedIds, id]);
      }
    } else {
      // Only one allowed, close all but the clicked one
      setExpandedIds([id]);
    }
  };

  return (
    <div role="tablist">
      {items.map((item, index) => {
        const isExpanded = expandedIds.includes(item.id);
        const panelId = `panel-${item.id}`;
        const triggerId = `trigger-${item.id}`;

        // Ensure refs are updated
        if (!accordionRefs.current[index]) {
          accordionRefs.current[index] = document.createElement('div');
        }

        return (
          <>
            <button
              key={item.id}
              id={triggerId}
              role="tab"
              aria-expanded={isExpanded}
              aria-controls={panelId}
              onClick={() => toggleAccordion(item.id)}
              tabIndex={0}
              ref={(el) => (accordionRefs.current[index] = el!)}
            >
              {item.title}
            </button>
            <div
              id={panelId}
              role="tabpanel"
              aria-labelledby={triggerId}
              hidden={!isExpanded}
              tabIndex={isExpanded ? 0 : -1}
            >
              {item.content}
            </div>
          </>
        );
      })}
    </div>
  );
}
