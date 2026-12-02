import { useEffect, useRef } from 'react';

export function useInfiniteScroll(onIntersect: () => void, options?: IntersectionObserverInit): React.RefCallback<Element> {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const targetRef = useRef<Element | null>(null);

  useEffect(() => {
    if (targetRef.current) {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }

      observerRef.current = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            onIntersect();
          }
        });
      }, options);

      observerRef.current.observe(targetRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [onIntersect, options]);

  return (node: Element | null) => {
    targetRef.current = node;
  };
}
