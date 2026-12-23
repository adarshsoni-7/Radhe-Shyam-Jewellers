export const MOTION_CONFIG = {
  duration: 0.52,
  reverseDuration: 0.34,
  yOffset: 16,
  stagger: 0.06,
  ease: 'power3.out',
  startTrigger: 'top 93%',
  endTrigger: 'bottom 8%',
  // Bidirectional: play entering from top or bottom, smoothly reverse when leaving above start
  toggleActions: 'play none play reverse' as const,
};

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
