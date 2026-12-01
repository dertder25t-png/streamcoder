import React, { useRef, useEffect, forwardRef, useImperativeHandle } from 'react';

interface AccessibleModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const AccessibleModal: React.FC<AccessibleModalProps> = forwardRef<HTMLDivElement, AccessibleModalProps>(({ isOpen, onClose, title, children }, ref) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const firstFocusableElement = useRef<HTMLElement | null>(null);
  const lastFocusableElement = useRef<HTMLElement | null>(null);
  const initialFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (modalRef.current) {
      const focusableElements = Array.from(modalRef.current.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'));
      firstFocusableElement.current = focusableElements[0] as HTMLElement | null;
      lastFocusableElement.current = focusableElements[focusableElements.length - 1] as HTMLElement | null;
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      initialFocusRef.current = document.activeElement as HTMLElement | null;
      modalRef.current?.focus();
    } else {
      initialFocusRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab') {
        event.preventDefault();
        if (event.shiftKey) {
          if (document.activeElement === firstFocusableElement.current) {
            lastFocusableElement.current?.focus();
          }
        } else {
          if (document.activeElement === lastFocusableElement.current) {
            firstFocusableElement.current?.focus();
          }
        }
      } else if (event.key === 'Escape') {
        onClose();
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as HTMLElement)) {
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

  useImperativeHandle(ref, () => ({
    focus: () => {
      modalRef.current?.focus();
    }
  }));

  if (!isOpen) return null;

  return (
    <div
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      tabIndex={-1}
      onClick={(e) => e.stopPropagation()}
    >
      <h2 id="modal-title">{title}</h2>
      <button
        ref={buttonRef}
        type="button"
        onClick={onClose}
        style={{ display: 'none' }}
      >
        Close
      </button>
      <div ref={ref}>
        {children}
      </div>
    </div>
  );
});

export { AccessibleModal };
