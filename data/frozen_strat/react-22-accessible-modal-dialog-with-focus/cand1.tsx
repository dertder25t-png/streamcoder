import React, { useEffect, useRef, useState } from 'react';

interface AccessibleModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const AccessibleModal: React.FC<AccessibleModalProps> = ({ isOpen, onClose, title, children }) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const [wasFocusedBeforeOpen, setWasFocusedBeforeOpen] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      // Capture the focus before opening
      wasFocusedBeforeOpen.current = document.activeElement as HTMLElement | null;
      // Move focus to the modal when opening
      modalRef.current?.querySelector('[data-focus-trap="start"]')?.focus();
    } else {
      // Restore focus to the trigger element when closing
      wasFocusedBeforeOpen.current?.focus();
      wasFocusedBeforeOpen.current = null;
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          onClose();
        }
      };

      const trapFocus = (event: KeyboardEvent) => {
        if (event.key === 'Tab') {
          if (event.shiftKey) {
            const firstFocusableElement = modalRef.current?.querySelector('[data-focus-trap="start"]');
            if (firstFocusableElement === event.target) {
              modalRef.current?.querySelector('[data-focus-trap="end"]')?.focus();
              event.preventDefault();
            }
          } else {
            const lastFocusableElement = modalRef.current?.querySelector('[data-focus-trap="end"]');
            if (lastFocusableElement === event.target) {
              modalRef.current?.querySelector('[data-focus-trap="start"]')?.focus();
              event.preventDefault();
            }
          }
        }
      };

      document.addEventListener('keydown', handleKeyDown);
      modalRef.current?.addEventListener('keydown', trapFocus);

      return () => {
        document.removeEventListener('keydown', handleKeyDown);
        modalRef.current?.removeEventListener('keydown', trapFocus);
      };
    }
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      const handleOutsideClick = (event: MouseEvent) => {
        if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
          onClose();
        }
      };

      document.addEventListener('click', handleOutsideClick);

      return () => {
        document.removeEventListener('click', handleOutsideClick);
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      ref={modalRef}
      style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        backgroundColor: 'white',
        padding: '20px',
        boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
        zIndex: 1000,
      }}
    >
      <h2 id="modal-title">{title}</h2>
      <div data-focus-trap="start" tabIndex={-1}></div>
      {children}
      <div data-focus-trap="end" tabIndex={-1}></div>
    </div>
  );
};

export { AccessibleModal };
