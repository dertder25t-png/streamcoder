import React, { useEffect } from 'react';

// Tricky edge cases:
// - What if the ref is null or undefined?
// - What if the handler is not a function?
// - What if the component is unmounted before the event fires?
// - What if the event is triggered by a child element of the ref?

export function useClickOutside(ref: React.RefObject<HTMLElement | null>, handler: () => void): void {
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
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
