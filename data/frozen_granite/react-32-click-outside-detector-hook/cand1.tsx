import { useCallback, useEffect, useRef } from 'react';

/**
 * Custom hook that triggers `handler` when a mousedown or touchstart event occurs
 * outside the element referenced by `ref`. Does not trigger when clicking inside the element.
 * Cleans up event listeners automatically on unmount.
 *
 * @param ref - A React.RefObject pointing to the element that should be considered "inside".
 * @param handler - A function to call when a click outside the element occurs.
 */
export function useClickOutside(ref: React.RefObject<HTMLElement | null>, handler: () => void): void {
  const listenersRef = useRef<Set<() => void>>(new Set());

  const outsideClickHandler = useCallback(
    (event: React.MouseEvent | React.TouchEvent) => {
      // Resolve the current target element (must be valid)
      const targetElement = ref.current ?? null;
      if (targetElement === null) {
        // If ref is null/undefined, treat as outside (no element to protect)
        handler();
        return;
      }

      // Check if the event target is inside the referenced element
      if (targetElement === event.target as HTMLElement ||
          targetElement.contains((event.target as HTMLElement))) {
        // Inside the element – do nothing
        return;
      }

      // Outside the element – invoke handler
      handler();
    },
  , [ref, handler]);

  useEffect(() => {
    // Only attach listeners if we have a valid target element
    const element = ref.current;
    if (element === null) {
      return;
    }

    // Mouse events
    const mouseDownHandler = (e: React.MouseEvent) => {
      outsideClickHandler(e);
    };
    element.addEventListener('mousedown', mouseDownHandler);

    // Touch events (touchstart is sufficient to detect outside click)
    const touchStartHandler = (e: React.TouchEvent) => {
      // Prevent propagation issues: ensure we only handle the first touch
      outsideClickHandler(e);
    };
    element.addEventListener('touchstart', touchStartHandler, { passive: false });

    // Store cleanup callbacks
    listenersRef.current.add(() => {
      element.removeEventListener('mousedown', mouseDownHandler);
    });
    listenersRef.current.add(() => {
      element.removeEventListener('touchstart', touchStartHandler);
    });

    // Cleanup function
    return () => {
      listenersRef.current.forEach(cleanup => cleanup());
      listenersRef.current.clear();
    };
  }, [ref, outsideClickHandler]);
}
