import { useEffect, useRef } from 'react';

export function useClickOutside(
  ref: React.RefObject<HTMLElement | null>,
  handler: () => void
): void {
  useEffect(() => {
    if (ref.current === null) return;

    const handleClick = (event: MouseEvent | TouchEvent) => {
      // For touch events, the target might be a touchpoint; unwrap to HTMLElement
      const target = (event as MouseEvent).target as HTMLElement | null;
      if (event instanceof TouchEvent) {
        // Use the first touch point
        if ((event as TouchEvent).touches.length > 0) {
          target = (event as TouchEvent).touches[0].target as HTMLElement;
        }
      }

      if (target === null) return;

      if (ref.current && !ref.current.contains(target)) {
        handler();
      }
    };

    const cleanUp = () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('touchstart', handleClick);
    };

    document.addEventListener('mousedown', handleClick);
    document.addEventListener('touchstart', handleClick);

    return cleanUp;
  }, [ref, handler]);
}
