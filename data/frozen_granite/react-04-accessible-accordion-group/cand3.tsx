import React, { useState, useRef, useEffect, useCallback } from 'react';

export interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
}

export interface AccordionGroupProps {
  items: Array<AccordionItem>;
  allowMultiple?: boolean;
}

export const AccordionGroup: React.FC<AccordionGroupProps> = ({
  items,
  allowMultiple = false,
}) => {
  const [openItemIds, setOpenItemIds] = useState<Set<string>>(new Set());

  // Close all when allowMultiple === false and a new item is opened
  const closeAllWhenSingle = !allowMultiple;

  const toggleHandler = useCallback(
    (itemId: string) => {
      const item = items.find(i => i.id === itemId);
      if (!item) return;

      const isOpen = openItemIds.has(itemId);

      if (!isOpen) {
        // Opening: close previous open if single mode
        if (closeAllWhenSingle) {
          const previousOpenIds = Array.from(openItemIds);
          previousOpenIds.forEach(prevId => {
            if (prevId !== itemId) {
              setOpenItemIds(prevId => {
                const newSet = new Set(openItemIds);
                newSet.delete(prevId);
                return newSet;
              });
            }
          });
        }
        setOpenItemIds(prev => new Set([...prev, itemId]));
      } else {
        // Closing: just remove
        setOpenItemIds(prev => {
          const newSet = new Set(prev);
          newSet.delete(itemId);
          return newSet;
        });
      }
    },
    [items, openItemIds, allowMultiple],
  );

  const toggleRefMap = useRef<Record<string, HTMLButtonElement | null>>({});

  // Clean up ref when component unmounts
  useEffect(() => {
    return () => {
      toggleRefMap.current = {};
    };
  }, []);

  return (
    <div role="region" aria-labelledby={items[0]?.id}>
      {items.map(item => {
        const itemId = item.id;
        const isOpen = openItemIds.has(itemId);
        const buttonRef = useRef<HTMLButtonElement>(null);

        const handleToggle = () => {
          toggleHandler(itemId);
        };

        // Store ref on first render
        useEffect(() => {
          if (buttonRef.current) {
            toggleRefMap.current[itemId] = buttonRef.current;
          }
        }, [itemId]);

        return (
          <div
            key={itemId}
            role="accordionitem"
            aria-owns={`${itemId}-panel`}
            className="accordion-item"
          >
            <button
              ref={buttonRef}
              type="button"
              aria-controls={`${itemId}-panel`}
              id={`${itemId}-button`}
              className="accordion-button"
              onClick={handleToggle}
              aria-expanded={isOpen}
            >
              {item.title}
            </button>

            <div
              id={`${itemId}-panel`}
              role="region"
              aria-labelledby={`${itemId}-button`}
              hidden={!isOpen}
              className="accordion-panel"
            >
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
};
