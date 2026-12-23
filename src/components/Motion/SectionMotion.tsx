import { useRef, type ReactNode } from 'react';
import { useScrollAnimations } from '../../hooks/useScrollAnimations';

interface SectionMotionProps {
  children: ReactNode;
  className?: string;
  staggerSelector?: string;
}

export function SectionMotion({
  children,
  className = '',
  staggerSelector,
}: SectionMotionProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  useScrollAnimations(sectionRef, { itemSelector: staggerSelector });

  return (
    <div ref={sectionRef} className={className}>
      {children}
    </div>
  );
}
