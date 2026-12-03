import React, { useEffect } from 'react';

// Tricky edge case: What if the ref is null when the click event occurs?
// Boundary input: What if the click event happens immediately after the component mounts?
// Cleanup requirement: Ensure event listeners are removed when the component unmounts.

export function useClickOutside(ref: React.RefObject<HTMLElement | null>, callback: () => void): void {
  useEffect(() => {
    const handleClick = (event: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        callback();
      }
    };

    document.addEventListener('mousedown', handleClick);
    document.addEventListener('touchstart', handleClick);

    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('touchstart', handleClick);
    };
  }, [ref, callback]);
}
