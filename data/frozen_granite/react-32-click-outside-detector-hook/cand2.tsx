import { useEffect, useRef, MutableRefObject } from 'react';

/**
 * Custom hook that triggers `handler` when a mousedown or touchstart event occurs
 * outside the element referenced by `ref`. Does not fire when clicking inside the element.
 * Cleans up event listeners on unmount.
 *
 * @param ref - A React.RefObject<HTMLElement | null> pointing to the element that should be excluded.
 * @param handler - A function with no parameters that will be called on click outside.
 */
export function useClickOutside(ref: MutableRefObject<HTMLElement | null>, handler: () => void): void {
  const rootRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (rootRef.current === null) return;

    const handleMouseDown = (e: MouseEvent) => {
      if (isOutside(ref.current, rootRef.current, e)) {
        handler();
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      // Use the first touch point for simplicity
      const touch = e.touches[0];
      if (touch) {
        const touchPos = {
          x: touch.clientX,
          y: touch.clientY,
        };
        if (isOutside(ref.current, rootRef.current, touchPos)) {
          handler();
        }
      }
    };

    rootRef.current?.addEventListener('mousedown', handleMouseDown, { passive: false });
    rootRef.current?.addEventListener('touchstart', handleTouchStart, { passive: false });

    return () => {
      rootRef.current?.removeEventListener('mousedown', handleMouseDown);
      rootRef.current?.removeEventListener('touchstart', handleTouchStart);
    };
  }, [ref, handler]);
}

/**
 * Determines whether the given position is outside the target element.
 * @param target - The element to test against (may be null).
 * @param root - The root element where coordinates are relative (may be null).
 * @param pos - Coordinates { x, y } in client coordinates.
 * @returns true if the position is outside target, false if inside or null target.
 */
function isOutside(
  target: HTMLElement | null,
  root: HTMLElement | null,
  pos: { x: number; y: number } | MouseEvent
): boolean {
  if (!target || !root) {
    // If target or root is null, consider outside (caller should ensure root exists)
    return true;
  }

  // For MouseEvent, extract clientX / clientY
  const clientX = pos instanceof MouseEvent ? pos.clientX : pos.x;
  const clientY = pos instanceof MouseEvent ? pos.clientY : pos.y;

  const rect = target.getBoundingClientRect();

  // Check if the point is inside the target (including edges? Typically strict inside)
  const insideTarget = clientX >= rect.left && clientX <= rect.right &&
                       clientY >= rect.top && clientY <= rect.bottom;

  // Outside means NOT inside the target
  return !insideTarget;
}
