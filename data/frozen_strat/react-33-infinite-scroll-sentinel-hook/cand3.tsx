import { useEffect, useRef } from 'react';

export function useInfiniteScroll(
  onIntersect: () => void,
  options?: IntersectionObserverInit
): React.RefCallback<Element> {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const targetRef = useRef<Element | null>(null);

  useEffect(() => {
    if (!targetRef.current) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          onIntersect();
        }
      });
    }, options);

    observer.observe(targetRef.current);

    return () => {
      observer.unobserve(targetRef.current);
      observer.disconnect();
    };
  }, [onIntersect, options]);

  return (node) => {
    targetRef.current = node;
  };
}
