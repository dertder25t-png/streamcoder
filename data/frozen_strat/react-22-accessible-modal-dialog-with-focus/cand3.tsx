import React, { useRef, useEffect, useState } from 'react';

const AccessibleModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}> = ({ isOpen, onClose, title, children }) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const [prevFocus, setPrevFocus] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setPrevFocus(document.activeElement as HTMLElement);
      modalRef.current?.setAttribute('aria-labelledby', title.replace(/\s+/g, '-'));
      modalRef.current?.focus();
    } else {
      modalRef.current?.removeAttribute('aria-labelledby');
      prevFocus?.focus();
    }
  }, [isOpen, title, prevFocus]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    const modalElement = modalRef.current;
    if (modalElement) {
      modalElement.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      if (modalElement) {
        modalElement.removeEventListener('keydown', handleKeyDown);
      }
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const modalElement = modalRef.current;
    if (!modalElement) return;

    const focusableElements = modalElement.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    const firstFocusable = focusableElements[0] as HTMLElement;
    const lastFocusable = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleFocus = (e: FocusEvent) => {
      if (e.target === modalElement) {
        firstFocusable.focus();
      }
    };

    modalElement.addEventListener('focusin', handleFocus);

    return () => {
      modalElement.removeEventListener('focusin', handleFocus);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const modalElement = modalRef.current;
    if (!modalElement) return;

    const focusableElements = modalElement.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    const firstFocusable = focusableElements[0] as HTMLElement;
    const lastFocusable = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        if (e.shiftKey) {
          if (document.activeElement === firstFocusable) {
            lastFocusable.focus();
          }
        } else {
          if (document.activeElement === lastFocusable) {
            firstFocusable.focus();
          }
        }
      }
    };

    modalElement.addEventListener('keydown', handleKeyDown);

    return () => {
      modalElement.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      ref={modalRef}
      onClick={(e) => e.stopPropagation()}
      style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '80%',
        maxWidth: '600px',
        padding: '20px',
        background: 'white',
        boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
        zIndex: 1000,
      }}
    >
      <h2 id={title.replace(/\s+/g, '-')}>{title}</h2>
      <button onClick={onClose}>Close</button>
      <div>{children}</div>
    </div>
  );
};

export { AccessibleModal };
