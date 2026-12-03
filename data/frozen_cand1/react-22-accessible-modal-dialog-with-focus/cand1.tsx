import React, { useRef, useEffect, useState, forwardRef, useImperativeHandle } from 'react';

interface AccessibleModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const AccessibleModal = forwardRef<HTMLDivElement, AccessibleModalProps>(({ isOpen, onClose, title, children }, ref) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [originalFocus, setOriginalFocus] = useState<HTMLElement | null>(null);

  useImperativeHandle(ref, () => ({
    focus() {
      modalRef.current?.querySelector('[tabindex="0"]')?.focus();
    }
  }));

  useEffect(() => {
    if (isOpen) {
      setOriginalFocus(document.activeElement as HTMLElement);
      modalRef.current?.querySelector('[tabindex="0"]')?.focus();
    } else {
      originalFocus?.focus?.();
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const handleOutsideClick = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleOutsideClick);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [isOpen, onClose, originalFocus]);

  useEffect(() => {
    if (isOpen && modalRef.current) {
      const handleTab = (event: KeyboardEvent) => {
        if (event.key === 'Tab') {
          const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          );
          const first = focusableElements[0];
          const last = focusableElements[focusableElements.length - 1];
          if (event.shiftKey) {
            if (document.activeElement === first) {
              last.focus();
              event.preventDefault();
            }
          } else {
            if (document.activeElement === last) {
              first.focus();
              event.preventDefault();
            }
          }
        }
      };

      modalRef.current.addEventListener('keydown', handleTab);

      return () => {
        modalRef.current?.removeEventListener('keydown', handleTab);
      };
    }
  }, [isOpen]);

  return (
    <div
      role={isOpen ? 'dialog' : undefined}
      aria-modal={isOpen ? 'true' : undefined}
      aria-labelledby={isOpen ? `modal-title-${title}` : undefined}
      ref={modalRef}
      style={{ display: isOpen ? 'block' : 'none' }}
    >
      <h2 id={`modal-title-${title}`}>{title}</h2>
      {children}
      <button ref={triggerRef} onClick={() => onClose()} aria-label="Close modal">
        Close
      </button>
    </div>
  );
});

export { AccessibleModal };
