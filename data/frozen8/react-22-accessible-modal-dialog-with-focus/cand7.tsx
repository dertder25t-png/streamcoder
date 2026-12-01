import React, { useRef, useEffect } from 'react';

interface AccessibleModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const AccessibleModal: React.FC<AccessibleModalProps> = ({ isOpen, onClose, title, children }) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const focusableElementsRef = useRef<HTMLElement[]>([]);

  useEffect(() => {
    if (!isOpen) return;

    const focusableElements = Array.from(modalRef.current?.querySelectorAll<HTMLElement>(`
      a[href],
      button,
      input:not([disabled]),
      select:not([disabled]),
      textarea:not([disabled]),
      [tabindex]:not([tabindex="-1"])
    `) || []);

    focusableElementsRef.current = focusableElements;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab') {
        if (event.shiftKey) {
          if (document.activeElement === focusableElements[0]) {
            event.preventDefault();
            focusableElements[focusableElements.length - 1].focus();
          }
        } else {
          if (document.activeElement === focusableElements[focusableElements.length - 1]) {
            event.preventDefault();
            focusableElements[0].focus();
          }
        }
      } else if (event.key === 'Escape') {
        onClose();
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('click', handleClickOutside);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && modalRef.current) {
      const firstFocusable = focusableElementsRef.current[0];
      firstFocusable?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      triggerRef.current?.focus();
    }
  }, [isOpen]);

  return (
    <>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={isOpen ? title : undefined}
          ref={modalRef}
          tabIndex={-1}
        >
          <h2 id={title}>{title}</h2>
          {children}
        </div>
      )}
    </>
  );
};

export { AccessibleModal };
