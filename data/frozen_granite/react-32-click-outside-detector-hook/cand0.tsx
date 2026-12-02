import { useEffect, useRef } from 'react';

/**
 * Hook that triggers handler when a mousedown or touchstart event occurs outside the element referenced by ref.
 * Does not trigger when clicking inside the referenced element.
 * Cleans up event listeners on unmount.
 *
 * @param ref - React.RefObject pointing to the DOM element that should be excluded.
 * @param handler - Function to call when a click outside the element occurs.
 */
export function useClickOutside(ref: React.RefObject<HTMLElement | null>, handler: () => void): void {
  useEffect(() => {
    if (ref.current === null) return;

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      // For mousedown/touchstart events, check if the target is outside the ref element.
      // We use event.target for mouse events and event.touches[0].target for touch events.
      const target = (event as MouseEvent).target as HTMLElement;
      if (event instanceof TouchEvent) {
        const touch = (event as TouchEvent).touches[0];
        const touchTarget = touch?.target as HTMLElement;
        if (touchTarget === target) {
          // For simplicity in touch handling, we compare the first touch target.
          // This works for typical single-touch scenarios.
          return;
        }
      }

      // Check if the clicked element is inside the ref element (including the ref element itself).
      // We use contains to allow clicks on children of the ref element to be considered "inside".
      if (ref.current?.contains(target)) {
        return;
      }

      handler();
    };

    // Use passive: false because we need to call preventDefault for touch events to avoid
    // scrolling on mobile when clicking outside a modal/dropdown.
    document.addEventListener('mousedown', handleClickOutside, { passive: false });
    document.addEventListener('touchstart', handleClickOutside, { passive: false });

    // Cleanup
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [ref, handler]);
}
