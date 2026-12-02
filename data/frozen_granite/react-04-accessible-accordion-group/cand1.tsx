import React, { useState, useRef } from 'react';

interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
}

interface AccordionGroupProps {
  items: AccordionItem[];
  allowMultiple: boolean;
}

const AccordionGroup = ({ items, allowMultiple = false }: AccordionGroupProps) => {
  const [openItems, setOpenItems] = useState<string[]>([]);

  const handleItemClick = (itemId: string) => {
    if (allowMultiple) {
      if (openItems.includes(itemId)) {
        setOpenItems(openItems.filter(id => id !== itemId));
      } else {
        setOpenItems([...openItems, itemId]);
      }
    } else {
      // close any previously open item
      if (openItems.length > 0) {
        setOpenItems([]);
      }
      // toggle current item
      if (openItems.includes(itemId)) {
        setOpenItems(openItems.filter(id => id !== itemId));
      } else {
        setOpenItems([itemId]);
      }
    }
  };

  return (
    <div role="region" aria-label="Accordion group">
      {items.map(item => {
        const itemId = item.id;
        const isOpen = openItems.includes(itemId);
        const controlsId = `${itemId}-panel`;

        return (
          <fieldset key={itemId} tabIndex={0}>
            <button
              type="button"
              role="button"
              aria-controls={`${itemId}-panel`}
              aria-expanded={isOpen}
              id={`${itemId}-trigger`}
              onClick={() => handleItemClick(itemId)}
              className="accordion-trigger"
            >
              {item.title}
              {/* Optional arrow indicator */}
              {isOpen ? ' ▲' : ' ▼'}
            </button>

            <div
              role="region"
              aria-labelledby={`${itemId}-trigger`}
              aria-hidden={isOpen}
              id={controlsId}
              className="accordion-panel"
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
export type { AccordionItem, AccordionGroupProps };
