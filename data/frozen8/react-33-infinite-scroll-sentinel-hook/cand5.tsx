import { useEffect, useRef, useState } from 'react';

export function useInfiniteScroll(
  onIntersect: () => void,
  options?: IntersectionObserverInit
): React.RefCallback<Element> {
  const [sentinelRef, setSentinelRef] = useState<HTMLDivElement | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    if (!sentinelRef) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            onIntersect();
          }
        });
      },
      {
        ...options,
        root: null,
        rootMargin: '0px',
        threshold: 0.1,
      }
    );

    observerRef.current.observe(sentinelRef);

    return () => {
      observerRef.current?.disconnect();
    };
  }, [onIntersect, options, sentinelRef]);

  const sentinelCallback = (node: HTMLDivElement | null) => {
    if (node !== sentinelRef) {
      setSentinelRef(node);
    }
  };

  return sentinelCallback;
}
