import React, { useEffect, useRef } from 'react';

/**
 * IntersectionObserver options with a default threshold of 0.1.
 */
const defaultOptions: IntersectionObserverInit = {
  threshold: 0.1,
};

/**
 * Custom hook to handle infinite scroll using IntersectionObserver.
 * @param onIntersect Callback function to trigger when the sentinel enters the viewport.
 * @param options Optional IntersectionObserverInit options.
 * @returns A React RefCallback<Element> to attach to the sentinel element.
 */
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
    }, { ...defaultOptions, ...options });

    observer.observe(targetRef.current);

    return () => {
      observer.disconnect();
    };
  }, [onIntersect, options]);

  return (ref) => {
    if (ref) {
      targetRef.current = ref;
    }
  };
}
