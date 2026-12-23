import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  getStickyNavbarOffset,
  resolveAnchorScrollY,
  SMOOTH_SCROLL_CONFIG,
} from '../../utils/smoothScroll';
import { prefersReducedMotion } from './animationConfig';

let gsapRegistered = false;

export function ensureGsapRegistered(): void {
  if (!gsapRegistered && typeof window !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    gsapRegistered = true;
  }
}

export interface SmoothScrollApi {
  scrollToTop: (options?: { immediate?: boolean }) => void;
  scrollToY: (y: number, options?: { immediate?: boolean }) => void;
  scrollToElement: (
    target: HTMLElement | string,
    options?: { immediate?: boolean; extraOffsetPx?: number },
  ) => void;
  refreshScrollTriggers: () => void;
}

const SmoothScrollContext = createContext<SmoothScrollApi | null>(null);

export function useSmoothScroll(): SmoothScrollApi {
  const ctx = useContext(SmoothScrollContext);
  if (ctx) return ctx;

  return {
    scrollToTop: () => {
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    },
    scrollToY: (y: number) => {
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: Math.max(0, y), behavior: 'instant' });
      }
    },
    scrollToElement: (target, options) => {
      if (typeof window === 'undefined' || typeof document === 'undefined') return;
      const el = typeof target === 'string' ? document.getElementById(target) : target;
      if (!el) return;
      const offset = getStickyNavbarOffset(undefined, options?.extraOffsetPx);
      const y = resolveAnchorScrollY(
        el.getBoundingClientRect().top,
        window.scrollY,
        offset,
      );
      window.scrollTo({ top: y, behavior: options?.immediate ? 'instant' : 'auto' });
    },
    refreshScrollTriggers: () => {
      if (typeof window !== 'undefined') {
        ensureGsapRegistered();
        ScrollTrigger.refresh();
      }
    },
  };
}

export function AnimationProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    ensureGsapRegistered();

    let lenis: Lenis | null = null;
    let tickerCallback: ((time: number) => void) | null = null;

    if (!prefersReducedMotion()) {
      lenis = new Lenis({
        lerp: SMOOTH_SCROLL_CONFIG.lerp,
        wheelMultiplier: SMOOTH_SCROLL_CONFIG.wheelMultiplier,
        smoothWheel: true,
        syncTouch: false,
        autoRaf: false,
        autoResize: true,
        overscroll: true,
      });

      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);

      tickerCallback = (timeSec: number) => {
        lenis?.raf(timeSec * 1000);
      };
      gsap.ticker.add(tickerCallback);
      gsap.ticker.lagSmoothing(0);
    }

    const refresh = () => {
      ScrollTrigger.refresh();
      lenis?.resize();
    };

    const rafId = requestAnimationFrame(refresh);
    window.addEventListener('resize', refresh, { passive: true });
    window.addEventListener('load', refresh, { passive: true });
    if (document.fonts && typeof document.fonts.ready?.then === 'function') {
      void document.fonts.ready.then(refresh);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', refresh);
      window.removeEventListener('load', refresh);
      if (tickerCallback) {
        gsap.ticker.remove(tickerCallback);
      }
      if (lenis) {
        lenis.off('scroll', ScrollTrigger.update);
        lenis.destroy();
      }
      lenisRef.current = null;
    };
  }, []);

  const scrollToTop = useCallback((options?: { immediate?: boolean }) => {
    if (typeof window === 'undefined') return;
    const immediate = options?.immediate ?? true;
    const lenis = lenisRef.current;

    if (lenis && !prefersReducedMotion()) {
      lenis.scrollTo(0, { immediate });
    } else {
      window.scrollTo({ top: 0, behavior: immediate ? 'instant' : 'auto' });
    }
  }, []);

  const scrollToY = useCallback((y: number, options?: { immediate?: boolean }) => {
    if (typeof window === 'undefined') return;
    const clampedY = Math.max(0, Math.round(y));
    const immediate = options?.immediate ?? true;
    const lenis = lenisRef.current;

    if (lenis && !prefersReducedMotion()) {
      lenis.scrollTo(clampedY, { immediate });
    } else {
      window.scrollTo({ top: clampedY, behavior: immediate ? 'instant' : 'auto' });
    }
  }, []);

  const scrollToElement = useCallback(
    (
      target: HTMLElement | string,
      options?: { immediate?: boolean; extraOffsetPx?: number },
    ) => {
      if (typeof window === 'undefined' || typeof document === 'undefined') return;
      const el = typeof target === 'string' ? document.getElementById(target) : target;
      if (!el) return;

      const offsetPx = getStickyNavbarOffset(undefined, options?.extraOffsetPx);
      const immediate = Boolean(options?.immediate) || prefersReducedMotion();
      const lenis = lenisRef.current;

      if (lenis && !prefersReducedMotion()) {
        lenis.scrollTo(el, {
          offset: -offsetPx,
          immediate,
          duration: immediate ? undefined : SMOOTH_SCROLL_CONFIG.anchorDurationSec,
        });
      } else {
        const y = resolveAnchorScrollY(
          el.getBoundingClientRect().top,
          window.scrollY,
          offsetPx,
        );
        window.scrollTo({ top: y, behavior: immediate ? 'instant' : 'auto' });
      }
    },
    [],
  );

  const refreshScrollTriggers = useCallback(() => {
    if (typeof window === 'undefined') return;
    ensureGsapRegistered();
    lenisRef.current?.resize();
    ScrollTrigger.refresh();
  }, []);

  const api = useMemo<SmoothScrollApi>(
    () => ({
      scrollToTop,
      scrollToY,
      scrollToElement,
      refreshScrollTriggers,
    }),
    [scrollToTop, scrollToY, scrollToElement, refreshScrollTriggers],
  );

  return (
    <SmoothScrollContext.Provider value={api}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
