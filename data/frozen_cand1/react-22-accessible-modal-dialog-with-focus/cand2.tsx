import React, { useRef, useEffect, forwardRef, Ref } from 'react';

// Tricky edge cases:
// - What if the backdrop is clicked while the dialog is open?
// - How should focus be restored if the trigger element is removed from the DOM?
// - What if the dialog content changes while it's open?
// - How should focus be managed if the dialog is opened programmatically (without a trigger)?

interface AccessibleModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const AccessibleModal: React.FC<AccessibleModalProps> = forwardRef(
  ({ isOpen, onClose, title, children }, ref: Ref<HTMLDivElement | null>) => {
    const modalRef = useRef<HTMLDivElement | null>(null);
    const triggerRef = useRef<HTMLElement | null>(null);
    const firstFocusableElementRef = useRef<HTMLElement | null>(null);
    const lastFocusableElementRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
      if (isOpen) {
        const elements = Array.from(
          modalRef.current?.querySelectorAll(
            'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
          ) || []
        ) as HTMLElement[];
        if (elements.length > 0) {
          firstFocusableElementRef.current = elements[0];
          lastFocusableElementRef.current = elements[elements.length - 1];
        }
        modalRef.current?.focus();
      }
    }, [isOpen]);

    useEffect(() => {
      if (isOpen) {
        const handleKeyDown = (event: KeyboardEvent) => {
          if (event.key === 'Escape') {
            onClose();
          } else if (event.key === 'Tab') {
            event.preventDefault();
            if (event.shiftKey) {
              if (document.activeElement === firstFocusableElementRef.current) {
                lastFocusableElementRef.current?.focus();
              }
            } else {
              if (document.activeElement === lastFocusableElementRef.current) {
                firstFocusableElementRef.current?.focus();
              }
            }
          }
        };

        const handleClick = (event: MouseEvent) => {
          if (
            modalRef.current &&
            !modalRef.current.contains(event.target as HTMLElement)
          ) {
            onClose();
          }
        };

        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('click', handleClick);

        return () => {
          document.removeEventListener('keydown', handleKeyDown);
          document.removeEventListener('click', handleClick);
        };
      }
    }, [isOpen, onClose]);

    useEffect(() => {
      if (isOpen && ref) {
        const trigger = ref.current;
        if (trigger) {
          triggerRef.current = trigger;
          trigger.focus();
        }
      }
    }, [isOpen, ref]);

    return (
      isOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modalTitle"
          tabIndex={-1}
          ref={modalRef}
          onClick={(event) => event.stopPropagation()}
        >
          <h2 id="modalTitle">{title}</h2>
          {children}
        </div>
      ) : null
    );
  }
);

export { AccessibleModal };
