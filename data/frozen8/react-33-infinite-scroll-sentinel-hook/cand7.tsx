import { useEffect, useRef } from 'react';

export function useInfiniteScroll(onIntersect: () => void, options?: IntersectionObserverInit): React.RefCallback<Element> {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const elementRef = useRef<Element | null>(null);

  useEffect(() => {
    if (!elementRef.current) return;

    observerRef.current = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          onIntersect();
        }
      });
    }, options);

    observerRef.current.observe(elementRef.current);

    return () => {
      observerRef.current?.disconnect();
    };
  }, [options, onIntersect]);

  return (node) => {
    elementRef.current = node;
  };
}
