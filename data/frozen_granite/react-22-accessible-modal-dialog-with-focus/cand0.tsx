import * as React from 'react';

type AccessibleModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title: React.ReactNode;
  children: React.ReactNode;
};

let previouslyFocusedElement: HTMLElement | null = null;

export function AccessibleModal({ isOpen, onClose, title, children }: AccessibleModalProps) {
  if (!isOpen) {
    return null;
  }

  const triggerRef = React.useRef<HTMLElement | null>(null);
  const modalRef = React.useRef<HTMLDivElement>(null);

  // Capture focus before opening
  const focusTrapRef = React.useRef<boolean>(false);

  React.useEffect(() => {
    if (isOpen && focusTrapRef.current === false) {
      focusTrapRef.current = true;
      previouslyFocusedElement = document.activeElement as HTMLElement | null;
      if (previouslyFocusedElement) {
        previouslyFocusedElement.focus();
      }
    }
    return () => {
      focusTrapRef.current = false;
    };
  }, [isOpen]);

  // On close, restore focus if possible
  const handleClose = () => {
    onClose();
    if (previouslyFocusedElement) {
      previouslyFocusedElement.focus();
    }
  };

  // Cleanup previously focused element reference after restore
  React.useEffect(() => {
    if (!isOpen && previouslyFocusedElement) {
      // restore already happened in handleClose, but ensure cleanup
      previouslyFocusedElement = null;
    }
  }, []);

  // Determine focusable elements inside the modal
  const focusableElementsRef = React.useRef<HTMLElement[]>([]);

  // Collect focusable elements on mount/update
  React.useEffect(() => {
    if (modalRef.current) {
      const modalContent = modalRef.current;
      const focusable = Array.from(
        modalContent.querySelectorAll<HTMLElement>(
          'button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])'
        )
      );
      focusableElementsRef.current = focusable;
    }
  }, []);

  // Handle backdrop click and Escape
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === modalRef.current) {
      handleClose();
    }
  };

  const handleEscape = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      handleClose();
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      ref={modalRef}
      className="accessible-modal"
      onClick={(e) => {
        if (e.target === modalRef.current) {
          handleClose();
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          handleClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? `modal-title-${Math.random().toString(36).substr(2, 9)}` : undefined}
        tabIndex={-1}
      >
        {title && <h2 id={`modal-title-${Math.random().toString(36).substr(2, 9)}`}>{title}</h2>}
        {children}
      </div>

      {/* Focus management inside modal */}
      <div
        ref={modalRef}
        tabIndex={-1}
        onKeyDown={(e) => {
          const focusable = focusableElementsRef.current;
          if (focusable.length === 0) return;

          const firstFocusable = focusable[0];
          const lastFocusable = focusable[focusable.length - 1];
          const currentlyFocused = document.activeElement as HTMLElement | null;

          if (e.key === 'Tab' && currentlyFocused && currentlyFocused === firstFocusable) {
            // Shift+Tab on first -> last
            lastFocusable.focus();
            e.preventDefault();
          } else if (e.key === 'Shift' + '+' + 'Tab' && currentlyFocused && currentlyFocused === lastFocusable) {
            // Shift+Tab on last -> first
            firstFocusable.focus();
            e.preventDefault();
          } else if (e.key === 'Tab') {
            // Normal tab behavior - but we need to wrap if on last
            const idx = focusable.indexOf(currentlyFocused);
            if (idx === focusable.length - 1) {
              firstFocusable.focus();
              e.preventDefault();
            }
          } else if (e.key === 'Shift' + '+' + 'Tab') {
            // Normal shift-tab behavior - but we need to wrap if on first
            const idx = focusable.indexOf(currentlyFocused);
            if (idx === 0) {
              lastFocusable.focus();
              e.preventDefault();
            }
          }
        }}
      >
        {children}
      </div>
    </div>
  );
}
