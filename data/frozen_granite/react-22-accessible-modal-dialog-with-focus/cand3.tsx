import React, { useEffect, useRef, useState, ReactNode } from "react";

type AccessibleModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
};

export const AccessibleModal: React.FC<AccessibleModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement>(null);
  const [focusableEls, setFocusableEls] = useState<HTMLElement[]>([]);
  const [firstFocus, setFirstFocus] = useState<boolean>(false);
  const [restoredFocus, setRestoredFocus] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setFocusableEls([]);
      return;
    }
    const modal = modalRef.current;
    if (!modal) return;

    const raw = Array.from(
      modal.querySelectorAll(
        "button, [contenteditable='true'], [tabindex]",
      ),
    );
    // filter out elements with explicit hidden or non-focusable attributes?
    // simple: keep all that are not [aria-hidden="true"] and have tabindex !== "-1"?
    // For simplicity keep all that are in selector and not [aria-hidden="true"]
    const filtered = raw.filter(el =>
      !(el as HTMLElement).getAttribute("aria-hidden") === "true",
    );
    setFocusableEls(filtered);
    if (filtered.length > 0) {
      filtered[0].setAttribute("tabindex", "0");
      setFirstFocus(true);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      // capture trigger element if available
      if (triggerRef.current) {
        setRestoredFocus(triggerRef.current);
      }
      // focus first focusable element
      if (focusableEls.length > 0 && firstFocus) {
        focusableEls[0].focus();
      }
      document.addEventListener("keydown", handleKeyDown);
    } else {
      document.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen, focusableEls, firstFocus]);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key === "Tab") {
      const last = focusableEls[focusableEls.length - 1];
      const first = focusableEls[0];
      if (!last || !first) return;
      if (e.shiftKey) {
        // Shift+Tab on first should wrap to last
        if (document.activeElement === first) {
          last.focus();
          e.preventDefault();
          return;
        }
      } else {
        // Tab on last should wrap to first
        if (document.activeElement === last) {
          first.focus();
          e.preventDefault();
          return;
        }
      }
    }
  };

  const handleClose = () => {
    onClose();
  };

  const handleBackdropClick = (e: MouseEvent) => {
    if (e.target === modalRef.current) {
      handleClose();
    }
  };

  useEffect(() => {
    if (isOpen) {
      // ensure triggerRef exists (caller must pass ref via wrapper or we capture via children? Not possible)
      // We'll store the element that had focus before open in restoredFocus
      const saved = restoredFocus;
      if (saved) setRestoredFocus(null);
    } else {
      // restore focus if saved
      if (restoredFocus) {
        restoredFocus.focus();
        setRestoredFocus(null);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      ref={modalRef}
      className="modal"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? "modal-title" : undefined}
    >
      {title && (
        <h2 id="modal-title">{title}</h2>
      )}
      {children}
      {focusableEls.map((el, i) => (
        <div
          key={i}
          className="focusable"
          ref={el => (el as HTMLElement)?.setAttribute("tabindex", "0")}
        >
          {el}
        </div>
      ))}
    </div>
  );
};
