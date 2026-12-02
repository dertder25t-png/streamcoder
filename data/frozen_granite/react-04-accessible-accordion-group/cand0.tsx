import React, { useState, useRef, ReactNode } from 'react';

export interface AccordionItem {
  id: string;
  title: string;
  content: ReactNode;
}

export interface AccordionGroupProps {
  items: Array<{ id: string; title: string; content: ReactNode }>;
  allowMultiple?: boolean;
}

export function AccordionGroup({ items, allowMultiple = false }: AccordionGroupProps) {
  const [openIds: string[]] = useState<string[]>([]);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const handleToggle = (id: string) => {
    if (allowMultiple) {
      // toggle open state without closing others
      if (openIds.includes(id)) {
        openIds.splice(openIds.indexOf(id), 1);
        triggerRefs.current[id]?.setAttribute('aria-expanded', 'false');
      } else {
        openIds.push(id);
        triggerRefs.current[id]?.setAttribute('aria-expanded', 'true');
      }
    } else {
      // single open mode: close previous open item(s) and open the clicked one
      openIds = [id];
      // close previous open trigger(s) if any
      for (const oid of openIds.slice(1)) {
        triggerRefs.current[oid]?.setAttribute('aria-expanded', 'false');
        triggerRefs.current[oid]?.classList.remove('closed');
      }
      // update current trigger
      triggerRefs.current[id]?.setAttribute('aria-expanded', 'true');
      triggerRefs.current[id]?.classList.remove('closed');
    }
  };

  return (
    <div className="accordion-group">
      {items.map(item => {
        const id = item.id;
        const isOpen = openIds.includes(id);
        return (
          <div key={id} className="accordion-item">
            <button
              type="button"
              id={`accordion-trigger-${id}`}
              aria-controls={`accordion-panel-${id}`}
              aria-expanded={isOpen ? 'true' : 'false'}
              className="accordion-trigger"
              ref={el => (triggerRefs.current[id] = el)}
              onClick={() => handleToggle(id)}
            >
              {item.title}
            </button>

            <div
              id={`accordion-panel-${id}`}
              role="region"
              aria-labelledby={`accordion-trigger-${id}`}
              className={`accordion-panel ${isOpen ? 'open' : ''}`}
            >
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
