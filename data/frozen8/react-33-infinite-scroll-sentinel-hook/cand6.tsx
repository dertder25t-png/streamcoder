import React, { useEffect, useRef } from 'react';

const useInfiniteScroll = (
  onIntersect: () => void,
  options: IntersectionObserverInit = {}
): React.RefCallback<Element> => {
  const ref = useRef<Element | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    observerRef.current = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          onIntersect();
        }
      });
    }, options);

    observerRef.current.observe(element);

    return () => {
      observerRef.current?.disconnect();
    };
  }, [onIntersect, options]);

  return ref.current ? (node) => (ref.current = node) : null;
};

export { useInfiniteScroll };
