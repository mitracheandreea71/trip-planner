'use client';

import { useEffect, useRef, type ReactNode } from 'react';

export function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element || !('IntersectionObserver' in window)) return;

    element.dataset.reveal = 'hidden';
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        element.dataset.reveal = 'visible';
        observer.unobserve(element);
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' },
    );
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return <div ref={elementRef} className={className}>{children}</div>;
}
