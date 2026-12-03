import React, { useEffect } from 'react';

// Edge cases to consider:
// 1. The referenced element might be null or undefined when the event fires.
// 2. The event should not trigger if the click occurs inside the referenced element.
// 3. The event listeners need to be cleaned up when the component unmounts to avoid memory leaks.

export function useClickOutside(ref: React.RefObject<HTMLElement | null>, handler: () => void): void {
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      const clickedElement = event.target as HTMLElement | null;
      if (ref.current && !ref.current.contains(clickedElement)) {
        handler();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [ref, handler]);
}
