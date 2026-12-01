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
  const [focusableElements, setFocusableElements] = useState<HTMLElement[]>([]);
  const [firstFocusable, setFirstFocusable] = useState<HTMLElement | null>(null);
  const [lastFocusable, setLastFocusable] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen && modalRef.current) {
      const elements = Array.from(
        modalRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
      ) as HTMLElement[];
      setFocusableElements(elements);
      setFirstFocusable(elements[0] ?? null);
      setLastFocusable(elements[elements.length - 1] ?? null);
      modalRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab' && !event.shiftKey) {
        if (document.activeElement === lastFocusable) {
          event.preventDefault();
          firstFocusable?.focus();
        }
      } else if (event.key === 'Tab' && event.shiftKey) {
        if (document.activeElement === firstFocusable) {
          event.preventDefault();
          lastFocusable?.focus();
        }
      } else if (event.key === 'Escape') {
        onClose();
        triggerRef.current?.focus();
      }
    };

    const handleClick = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as HTMLElement)) {
        onClose();
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('click', handleClick);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('click', handleClick);
    };
  }, [isOpen, onClose, firstFocusable, lastFocusable]);

  useEffect(() => {
    if (isOpen && modalRef.current) {
      modalRef.current.setAttribute('role', 'dialog');
      modalRef.current.setAttribute('aria-modal', 'true');
      modalRef.current.setAttribute('aria-labelledby', title);
    } else {
      modalRef.current?.removeAttribute('role');
      modalRef.current?.removeAttribute('aria-modal');
      modalRef.current?.removeAttribute('aria-labelledby');
    }
  }, [isOpen, title]);

  return (
    <>
      {isOpen && (
        <div
          ref={modalRef}
          tabIndex={-1}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center"
        >
          <div
            className="bg-white p-4 rounded-lg shadow-lg max-w-md w-full"
            role="dialog"
            aria-modal="true"
            aria-labelledby={title}
            ref={modalRef}
          >
            <h2 id={title} className="text-lg font-medium text-gray-900">
              {title}
            </h2>
            <button
              className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded"
              onClick={onClose}
            >
              X
            </button>
            {children}
          </div>
        </div>
      )}
    </>
  );
};

export { AccessibleModal };
