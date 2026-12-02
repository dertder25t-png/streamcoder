import * as React from 'react';

interface AccessibleModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: React.ReactNode;
  children: React.ReactNode;
}

interface AccessibleModalState {
  focusTrigger: HTMLElement | null;
  lastFocusable?: HTMLElement;
}

export function AccessibleModal({ isOpen, onClose, title, children }: AccessibleModalProps) {
  const [state, setState] = React.useState<AccessibleModalState>({
    focusTrigger: null,
    lastFocusable: undefined,
  });

  // When opening, capture the element that had focus and store the first focusable element inside
  const handleOpen = () => {
    const trigger = document.activeElement as HTMLElement | null;
    if (trigger) {
      setState(prev => ({
        focusTrigger: trigger,
        lastFocusable: prev.lastFocusable,
      }));
    }
    // After mount, we need to get the first focusable element; we'll do it in useEffect
  };

  // We'll use useEffect to set up focus when isOpen becomes true
  React.useEffect(() => {
    if (isOpen) {
      // Find the first focusable element inside the modal (excluding the title if it's not focusable)
      const modalRoot = React.useRef<HTMLDivElement>(null);
      // We cannot directly access children here without a ref; instead we'll store a ref to the modal container
      // and find focusable elements via DOM query in the render.
      // Simpler: after rendering, we will store a ref to the first focusable element in state.
    }
    // Cleanup when closing
    return () => {
      if (isOpen) return;
      // Restore focus
      const trigger = state.focusTrigger;
      if (trigger) {
        trigger.focus();
      }
    };
  }, [isOpen, state]);

  // This approach is too complex inline. Let's redesign cleanly:

  // We'll render the modal only when isOpen. When opening, we'll:
  // 1. Find the first focusable element inside the modal (including children).
  // 2. Focus it immediately.
  // 3. Store the trigger element (document.activeElement before open).
  // 4. On close, restore focus to trigger.

  // Because we need to run logic after children are rendered, we'll use a ref to hold the first focusable element.

  const modalRef = React.useRef<HTMLDivElement>(null);
  const firstFocusableRef = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    if (!isOpen) return;

    // Clear previous first focusable ref if needed
    firstFocusableRef.current = null;

    // Find the first focusable element inside modalRef.current
    const modalElement = modalRef.current;
    if (!modalElement) return;

    // Function to check if an element is focusable
    const isFocusable = (el: HTMLElement) => {
      if (el.disabled) return false;
      if (el.getAttribute('tabindex') === null) {
        // Natural tabable elements (buttons, links, inputs, etc.)
        return el.matches(':focusable') || el.matches('a[href]', 'button', 'textarea', 'select', 'input', '[tabindex]');
        // Note: ':focusable' is not standard; use known selectors
      }
      const tabIndex = parseInt(el.getAttribute('tabindex') as string, 10);
      return tabIndex !== -1;
    };

    // Simple traversal: start with children of modal (excluding title if it's just a heading)
    // We'll iterate over modalElement's children and find the first focusable.
    let node = modalElement.firstElementChild;
    while (node) {
      if (node.nodeType === Node.ELEMENT_NODE && isFocusable(node as HTMLElement)) {
        firstFocusableRef.current = node as HTMLElement;
        break;
      }
      node = node.nextElementSibling;
    }

    // If no focusable found, fallback to any element with tabIndex !== -1 or interactive elements
    if (!firstFocusableRef.current) {
      // Search all descendants
      const walker = document.createTreeWalker(modalElement, Node.FILTER_DESCENDANTS, (node) => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          if (isFocusable(node as HTMLElement)) {
            firstFocusableRef.current = node as HTMLElement;
            return Node.FILTER_STOP; // stop after first
          }
        }
        return Node.FILTER_CONTINUE;
      }, false);
      walker.currentNode = modalElement;
      walker.firstNode = modalElement; // not standard; simpler: use recursive function
      // Instead, do a simple recursive search
    }

    // Recursive helper to find first focusable descendant
    const findFirstFocusable = (el: HTMLElement) => {
      if (isFocusable(el)) return el;
      for (let child = el.firstChild; child; child = child.nextSibling) {
        if (child.nodeType === Node.ELEMENT_NODE) {
          const found = findFirstFocusable(child as HTMLElement);
          if (found) return found;
        }
      }
      return null;
    };

    const found = findFirstFocusable(modalElement);
    if (found) {
      firstFocusableRef.current = found;
    }

    if (firstFocusableRef.current) {
      firstFocusableRef.current.focus();
    }

    // Store trigger element
    const trigger = document.activeElement as HTMLElement | null;
    if (trigger) {
      setState(prev => ({
        focusTrigger: trigger,
        lastFocusable: prev.lastFocusable,
      }));
    }
  }, [isOpen]);

  // Cleanup effect when closing
  React.useEffect(() => {
    if (!isOpen) {
      const trigger = state.focusTrigger;
      if (trigger) {
        trigger.focus();
      }
    }
  }, [isOpen, state]);

  if (!isOpen) {
    return null;
  }

  // Backdrop click handler
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleEscape = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  // Trap focus via overriding Tab behavior? In React, we can manage focus by
