import React, { useEffect } from 'react';

export function useClickOutside(ref: React.RefObject<HTMLElement | null>, handler: () => void): void {
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent | TouchEvent) => {
            const clickedElement = event.target as HTMLElement;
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
