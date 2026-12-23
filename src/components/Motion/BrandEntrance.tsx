import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  ENTRANCE_CONFIG,
  markSessionEntranceShown,
} from '../../utils/entranceExperience';
import { prefersReducedMotion } from './animationConfig';
import { ensureGsapRegistered } from './AnimationProvider';

interface BrandEntranceProps {
  logoSrc: string;
  logoAlt: string;
  active: boolean;
  onHeroRevealStart?: () => void;
  onComplete: () => void;
}

/**
 * Minimal, non-blocking luxury brand entrance overlay.
 * Uses the existing transparent RS emblem on warm ivory with a delicate champagne-gold line.
 * Never displays artificial loading percentages or waits for off-screen images.
 */
export function BrandEntrance({
  logoSrc,
  logoAlt,
  active,
  onHeroRevealStart,
  onComplete,
}: BrandEntranceProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const logoRef = useRef<HTMLDivElement | null>(null);
  const lineRef = useRef<HTMLDivElement | null>(null);
  const completedRef = useRef(false);
  const heroStartedRef = useRef(false);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onHeroRevealStartRef = useRef(onHeroRevealStart);
  onHeroRevealStartRef.current = onHeroRevealStart;

  useEffect(() => {
    if (!active) return;

    const triggerHeroStart = () => {
      if (heroStartedRef.current) return;
      heroStartedRef.current = true;
      onHeroRevealStartRef.current?.();
    };

    const finish = () => {
      if (completedRef.current) return;
      completedRef.current = true;
      if (overlayRef.current) {
        overlayRef.current.style.pointerEvents = 'none';
      }
      markSessionEntranceShown();
      triggerHeroStart();
      onCompleteRef.current();
    };

    if (prefersReducedMotion()) {
      finish();
      return;
    }

    const overlayEl = overlayRef.current;
    const logoEl = logoRef.current;
    const lineEl = lineRef.current;
    if (!overlayEl || !logoEl || !lineEl) {
      finish();
      return;
    }

    ensureGsapRegistered();

    // Hard safety timeout so visitor access is never stalled
    const safetyTimer = window.setTimeout(finish, ENTRANCE_CONFIG.safetyTimeoutMs);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      tl.fromTo(
        logoEl,
        { opacity: 0, scale: 0.94 },
        {
          opacity: 1,
          scale: 1,
          duration: ENTRANCE_CONFIG.fadeInDurationSec,
          ease: 'power3.out',
        },
        0,
      )
        .fromTo(
          lineEl,
          { scaleX: 0, opacity: 0 },
          {
            scaleX: 1,
            opacity: 1,
            duration: ENTRANCE_CONFIG.lineDurationSec,
            ease: 'power2.out',
          },
          0.14,
        )
        .call(
          () => {
            if (overlayEl) {
              overlayEl.style.pointerEvents = 'none';
            }
            triggerHeroStart();
          },
          undefined,
          ENTRANCE_CONFIG.heroTriggerDelaySec,
        )
        .to(
          overlayEl,
          {
            opacity: 0,
            duration: ENTRANCE_CONFIG.fadeOutDurationSec,
            ease: 'power2.inOut',
            onComplete: finish,
          },
          ENTRANCE_CONFIG.holdDelaySec,
        );
    }, overlayRef);

    return () => {
      window.clearTimeout(safetyTimer);
      ctx.revert();
    };
  }, [active]);

  if (!active) return null;

  return (
    <div
      ref={overlayRef}
      data-testid="brand-entrance-overlay"
      aria-hidden="true"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FBF8F4] px-6 select-none"
    >
      <div className="flex flex-col items-center">
        <div
          ref={logoRef}
          className="w-[116px] h-[98px] sm:w-[144px] sm:h-[122px] flex items-center justify-center"
        >
          <img
            src={logoSrc}
            alt={logoAlt}
            width={144}
            height={122}
            loading="eager"
            fetchPriority="high"
            decoding="sync"
            className="w-full h-full object-contain"
          />
        </div>

        <div
          ref={lineRef}
          className="mt-5 h-px w-[88px] origin-center bg-[#C49A55]"
        />
      </div>
    </div>
  );
}
