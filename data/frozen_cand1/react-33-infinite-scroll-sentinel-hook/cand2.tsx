import React, { useEffect, useRef } from 'react';

// Trickiest edge case: What if the component unmounts before the intersection occurs?
// Boundary input: What if onIntersect throws an error?
// Cleanup requirement: Ensure the IntersectionObserver is disconnected when the component unmounts or when the ref changes.

export function useInfiniteScroll(
  onIntersect: () => void,
  options?: IntersectionObserverInit
): React.RefCallback<Element> {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const elementRef = useRef<Element | null>(null);

  useEffect(() => {
    if (elementRef.current) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              onIntersect();
            }
          });
        },
        options
      );

      observer.observe(elementRef.current);
      observerRef.current = observer;
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
        observerRef.current = null;
      }
    };
  }, [onIntersect, options]);

  const handleRef = (element: Element | null) => {
    elementRef.current = element;
  };

  return handleRef;
}
