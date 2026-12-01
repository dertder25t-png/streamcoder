import React, { useRef, useEffect, FocusEvent } from 'react';

interface AccessibleModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const AccessibleModal: React.FC<AccessibleModalProps> = ({ isOpen, onClose, title, children }) => {
  const modalRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      modalRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          onClose();
        }
      };

      document.addEventListener('keydown', handleKeyDown);
      return () => {
        document.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isOpen, onClose]);

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (modalRef.current && !modalRef.current.contains(event.relatedTarget as Node)) {
      onClose();
    }
  };

  const trapFocus = (event: KeyboardEvent) => {
    if (event.key === 'Tab') {
      const focusableElements = modalRef.current?.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      const firstFocusable = focusableElements?.[0] as HTMLElement | null;
      const lastFocusable = focusableElements?.[focusableElements.length - 1] as HTMLElement | null;

      if (lastFocusable && lastFocusable === document.activeElement && !event.shiftKey) {
        firstFocusable?.focus();
        event.preventDefault();
      } else if (firstFocusable && firstFocusable === document.activeElement && event.shiftKey) {
        lastFocusable?.focus();
        event.preventDefault();
      }
    }
  };

  return (
    <div
      role={isOpen ? 'dialog' : undefined}
      aria-modal={isOpen ? 'true' : undefined}
      aria-labelledby={isOpen ? title : undefined}
      ref={modalRef}
      tabIndex={0}
      onBlur={handleBlur}
      onKeyDown={trapFocus}
      style={{
        display: isOpen ? 'block' : 'none',
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '80%',
        maxWidth: '600px',
        padding: '20px',
        backgroundColor: 'white',
        boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
        zIndex: 1000,
      }}
    >
      <h2 id={title}>{title}</h2>
      <button onClick={onClose} style={{ position: 'absolute', top: '10px', right: '10px' }}>Close</button>
      {children}
    </div>
  );
};

export { AccessibleModal };
