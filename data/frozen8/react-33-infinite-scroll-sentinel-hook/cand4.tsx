import React, { useEffect, useRef } from 'react';

interface UseInfiniteScrollOptions extends IntersectionObserverInit {
  threshold?: number | number[];
}

export const useInfiniteScroll = (
  onIntersect: () => void,
  options: UseInfiniteScrollOptions = {}
): React.RefCallback<Element> => {
  const { threshold = 0.1, ...observerOptions } = options;
  const observer = useRef<IntersectionObserver | null>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const currentObserver = observer.current;
    if (currentObserver) {
      currentObserver.disconnect();
    }

    const callback: IntersectionObserverCallback = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          onIntersect();
        }
      });
    };

    observer.current = new IntersectionObserver(callback, {
      ...observerOptions,
      threshold,
    });

    if (sentinelRef.current) {
      observer.current.observe(sentinelRef.current);
    }

    return () => {
      if (currentObserver) {
        currentObserver.disconnect();
      }
    };
  }, [onIntersect, observerOptions, threshold]);

  return (element) => {
    if (element) {
      sentinelRef.current = element;
    }
    return null;
  };
};
