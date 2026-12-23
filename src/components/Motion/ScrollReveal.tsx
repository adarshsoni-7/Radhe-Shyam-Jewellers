import { useRef, type ReactNode } from 'react';
import { useScrollAnimations } from '../../hooks/useScrollAnimations';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  itemSelector?: string;
  yOffset?: number;
  stagger?: number;
}

export function ScrollReveal({
  children,
  className = '',
  itemSelector,
  yOffset,
  stagger,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  useScrollAnimations(ref, { itemSelector, yOffset, stagger });

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
