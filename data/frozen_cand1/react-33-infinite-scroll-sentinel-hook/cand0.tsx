import React, { useEffect, useRef } from 'react';

// Tricky edge cases:
// - What if the ref changes between renders?
// - What if the component unmounts before the observer triggers?
// - How to handle multiple instances of the hook on the same component?
// - What if the onIntersect function is not provided?

export function useInfiniteScroll(
  onIntersect: () => void,
  options?: IntersectionObserverInit
): React.RefCallback<Element> {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const elementRef = useRef<Element | null>(null);

  useEffect(() => {
    if (!elementRef.current) return;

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

    return () => {
      observer.disconnect();
    };
  }, [onIntersect, options]);

  return (element) => {
    elementRef.current = element;
  };
}
