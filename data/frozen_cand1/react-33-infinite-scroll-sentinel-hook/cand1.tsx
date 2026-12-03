import { useEffect, useRef } from 'react';

export const useInfiniteScroll = (
  onIntersect: () => void,
  options?: IntersectionObserverInit
): React.RefCallback<Element> => {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const elementRef = useRef<Element | null>(null);

  useEffect(() => {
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

    observerRef.current = observer;

    return () => {
      observerRef.current?.disconnect();
    };
  }, [options, onIntersect]);

  useEffect(() => {
    if (elementRef.current) {
      observerRef.current?.observe(elementRef.current);
    }

    return () => {
      observerRef.current?.unobserve(elementRef.current!);
    };
  }, []);

  return (element) => {
    elementRef.current = element;
  };
};
