import React, {
  useEffect,
  useRef,
  useState,
  ReactNode,
  KeyboardEvent,
  MouseEvent,
  FC,
} from "react";

type AccessibleModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
};

const AccessibleModal: FC<AccessibleModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement>(null);
  const [focusableElements, setFocusableElements] = useState<HTMLElement[]>([]);
  const [firstFocusable, setFirstFocusable] = useState<HTMLElement | null>(null);
  const [lastFocusable, setLastFocusable] = useState<HTMLElement | null>(null);

  // Find all focusable elements inside the modal body (children)
  const getFocusableElements = (elements: HTMLElement[]) => {
    return elements.filter(
      (el) =>
        el.matches("a[href]") ||
        el.matches("textarea:not([disabled])") ||
        el.matches("input:not([disabled]):not(type='hidden')") ||
        el.matches("button:not([disabled])") ||
        el.matches("select:not([disabled])") ||
        el.matches("option") && el.getAttribute("selected") !== null ||
        el.matches("[tabindex]") && Number(el.getAttribute("tabindex")!) >= 0,
    );
  };

  // On mount or children change, recompute focusable elements
  useEffect(() => {
    if (!isOpen || modalRef.current === null) return;

    const modalBody = modalRef.current.querySelector(".modal-body");
    if (!modalBody) return;

    const rawElements = Array.from(modalBody.querySelectorAll<HTMLElement>(
      "a[href], textarea:not([disabled]), input:not([disabled]):not(type='hidden'), " +
        "button:not([disabled]), select:not([disabled]), [tabindex]",
    ));
    const focusable = getFocusableElements(rawElements);

    if (focusable.length === 0) {
      // fallback: pick the first focusable element inside modal
      focusable.push(modalBody.querySelector<HTMLElement>("a[href"], modalBody) ?? modalBody);
    }

    setFocusableElements(focusable);
    if (focusable.length > 0) {
      setFirstFocusable(focusable[0]);
      setLastFocusable(focusable[focusable.length - 1]);
    }

    // Focus the first focusable element
    if (focusable.length > 0) {
      focusable[0].focus();
    }
  }, [isOpen, children]);

  const restoreFocus = () => {
    if (triggerRef.current) {
      triggerRef.current.focus();
    }
  };

  useEffect(() => {
    if (isOpen) {
      restoreFocus(); // in case we need to restore after open? Actually restore only on close.
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      restoreFocus(); // ensure trigger gets focus initially? Not required but safe.
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      restoreFocus();
    }
  }, []);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  // Handle backdrop click
  const handleBackdropClick = (e: MouseEvent) => {
    if (e.target === modalRef.current) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        ref={modalRef}
        className="modal"
        onClick={(e) => {
          if (e.target === modalRef.current) onClose();
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? "modal-title" : undefined}
      >
        <div className="modal-header">
          {title && (
            <h2 id="modal-title">{title}</h2>
          )}
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="modal-body">
          {children}
        </div>
      </div>

      <div className="modal-backdrop" onClick={handleBackdropClick}></div>
    </>,
    {onOpenFocusTrap}
  )
};

export { AccessibleModal };
