import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { MOTION_CONFIG } from '../components/Motion/animationConfig';
import { ensureGsapRegistered } from '../components/Motion/AnimationProvider';

interface UseScrollAnimationsOptions {
  /** Optional selector scoped inside containerRef for staggered child reveals */
  itemSelector?: string;
  yOffset?: number;
  stagger?: number;
  disabled?: boolean;
}

/**
 * Bidirectional GSAP ScrollTrigger reveal scoped cleanly to a component ref.
 * - Preserves native scrolling (zero scroll-jacking).
 * - Animates cleanly on downward scroll and reverses gracefully on upward scroll.
 * - Immediately cleans up all ScrollTriggers via gsap.context().revert() on unmount.
 * - Automatically bypassed when prefers-reduced-motion is active.
 */
export function useScrollAnimations(
  containerRef: RefObject<HTMLElement | null>,
  options: UseScrollAnimationsOptions = {},
): void {
  const {
    itemSelector,
    yOffset = MOTION_CONFIG.yOffset,
    stagger = MOTION_CONFIG.stagger,
    disabled = false,
  } = options;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || disabled || typeof window === 'undefined') return;

    ensureGsapRegistered();

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const targets = itemSelector
        ? Array.from(el.querySelectorAll<HTMLElement>(itemSelector))
        : [el];
      if (targets.length === 0) return;

      // Keep elements already visible OR already scrolled past (e.g. direct anchor jump / Back-Forward restore)
      // immediately readable so upward scrolling never encounters invisible sections.
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.9) {
        gsap.set(targets, { opacity: 1, y: 0 });
        return;
      }

      gsap.set(targets, { opacity: 0, y: yOffset });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: MOTION_CONFIG.startTrigger,
          end: MOTION_CONFIG.endTrigger,
          toggleActions: MOTION_CONFIG.toggleActions,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            if (self.isActive || self.progress >= 1) {
              tl.play();
            }
          },
        },
      });

      tl.to(targets, {
        opacity: 1,
        y: 0,
        duration: MOTION_CONFIG.duration,
        stagger: targets.length > 1 ? stagger : 0,
        ease: MOTION_CONFIG.ease,
      });

      const st = tl.scrollTrigger;
      if (st && (st.isActive || st.progress >= 1)) {
        tl.play();
      }
    });

    return () => {
      mm.revert();
    };
  }, [containerRef, itemSelector, yOffset, stagger, disabled]);
}

interface UseSubtleParallaxOptions {
  yPercentRange?: number;
  startAtZero?: boolean;
  disabled?: boolean;
}

/**
 * Restrained desktop-only scroll parallax for editorial showcase plates.
 * Scoped with gsap.matchMedia() so tablet/mobile (< 1024px) and reduced-motion users
 * never run scrubbed parallax, including after live viewport resizes.
 */
export function useSubtleParallax(
  targetRef: RefObject<HTMLElement | null>,
  options: UseSubtleParallaxOptions = {},
): void {
  const { yPercentRange = 4, startAtZero = false, disabled = false } = options;

  useEffect(() => {
    const el = targetRef.current;
    if (!el || disabled || typeof window === 'undefined') return;

    ensureGsapRegistered();

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        el,
        { yPercent: startAtZero ? 0 : -yPercentRange },
        {
          yPercent: yPercentRange,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: startAtZero ? 'top top' : 'top bottom',
            end: 'bottom top',
            scrub: 0.65,
            invalidateOnRefresh: true,
          },
        },
      );
    });

    return () => {
      mm.revert();
    };
  }, [targetRef, yPercentRange, startAtZero, disabled]);
}
