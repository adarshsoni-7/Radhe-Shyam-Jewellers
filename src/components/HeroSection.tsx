import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import { useSubtleParallax } from '../hooks/useScrollAnimations';
import { Button } from './Button';
import { prefersReducedMotion } from './Motion/animationConfig';
import { ensureGsapRegistered } from './Motion/AnimationProvider';

interface HeroSectionProps {
  brandLogo?: {
    src: string;
    alt: string;
  };
  eyebrow: string;
  headline: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  image: {
    src: string;
    alt: string;
    caption: string;
  };
  entranceReady?: boolean;
  onNavigateHref?: (href: string) => void;
}

export function HeroSection({
  brandLogo,
  eyebrow,
  headline,
  description,
  primaryCta,
  secondaryCta,
  image,
  entranceReady = true,
  onNavigateHref,
}: HeroSectionProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const heroRef = useRef<HTMLElement | null>(null);
  const heroParallaxRef = useRef<HTMLDivElement | null>(null);
  const hasAnimatedRef = useRef(false);

  useSubtleParallax(heroParallaxRef, { yPercentRange: 4, startAtZero: true });

  useEffect(() => {
    if (!entranceReady || hasAnimatedRef.current) return;
    if (prefersReducedMotion()) {
      hasAnimatedRef.current = true;
      return;
    }

    const el = heroRef.current;
    if (!el) return;

    ensureGsapRegistered();
    hasAnimatedRef.current = true;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
      });

      tl.fromTo(
        '.hero-backdrop-glow',
        { opacity: 0 },
        { opacity: 1, duration: 0.55, clearProps: 'opacity' },
        0,
      )
        .fromTo(
          '.hero-eyebrow',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.5, clearProps: 'transform,opacity' },
          0.06,
        )
        .fromTo(
          '.hero-heading',
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.64, clearProps: 'transform,opacity' },
          0.16,
        )
        .fromTo(
          '.hero-description',
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.54, clearProps: 'transform,opacity' },
          0.28,
        )
        .fromTo(
          '.hero-cta-item',
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.48,
            stagger: 0.08,
            clearProps: 'transform,opacity',
          },
          0.38,
        )
        .fromTo(
          '.hero-media-frame',
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.68, clearProps: 'transform,opacity' },
          0.16,
        )
        .fromTo(
          '.hero-media-img',
          { scale: 1.05 },
          { scale: 1, duration: 0.9, clearProps: 'transform' },
          0.16,
        );
    }, heroRef);

    return () => {
      ctx.revert();
    };
  }, [entranceReady]);

  const handleCtaClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (!onNavigateHref || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    onNavigateHref(href);
  };

  return (
    <section
      ref={heroRef}
      id="home"
      aria-labelledby="hero-heading"
      className="relative w-full bg-[#FBF8F4] pt-6 sm:pt-8 lg:pt-10 pb-10 sm:pb-14 lg:pb-16 overflow-hidden"
    >
      {/* Subtle warm editorial wash */}
      <div
        aria-hidden="true"
        className="hero-backdrop-glow pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_76%_42%,rgba(240,230,220,0.85),transparent_62%)]"
      />

      <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 sm:gap-10 lg:gap-12">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 flex flex-col items-start text-left space-y-5 lg:space-y-6">
            <div className="hero-eyebrow flex items-center gap-3.5">
              {brandLogo && (
                <span className="inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden shrink-0">
                  <img
                    src={brandLogo.src}
                    alt={brandLogo.alt}
                    width={56}
                    height={56}
                    className="w-full h-full object-contain scale-[1.04] mix-blend-multiply"
                  />
                </span>
              )}
              <span className="h-px w-6 bg-[#C49A55]" aria-hidden="true" />
              <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#A96C20]">
                {eyebrow}
              </p>
            </div>

            <h1
              id="hero-heading"
              className="hero-heading font-serif text-[length:var(--type-hero-size)] font-semibold leading-[1.05] tracking-[-0.02em] text-[#292019] max-w-[14ch] sm:max-w-[15ch] text-balance"
            >
              {headline}
            </h1>

            <p className="hero-description text-[length:var(--type-body-size)] font-normal leading-[1.7] text-[#78695D] max-w-lg">
              {description}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 sm:gap-4 pt-1">
              <div className="hero-cta-item">
                <Button
                  href={primaryCta.href}
                  variant="primary"
                  size="lg"
                  className="sm:min-w-[214px]"
                  onClick={(event) => handleCtaClick(event, primaryCta.href)}
                >
                  <span>{primaryCta.label}</span>
                  <ArrowRight size={17} strokeWidth={1.8} aria-hidden="true" />
                </Button>
              </div>
              <div className="hero-cta-item">
                <Button
                  href={secondaryCta.href}
                  variant="secondary"
                  size="lg"
                  className="sm:min-w-[214px]"
                  onClick={(event) => handleCtaClick(event, secondaryCta.href)}
                >
                  {secondaryCta.label}
                </Button>
              </div>
            </div>
          </div>

          {/* Right Signature Necklace Presentation */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <figure className="hero-media-frame w-full max-w-[360px] sm:max-w-[420px] lg:max-w-[460px] flex flex-col items-center">
              <div className="w-full rounded-[24px] bg-gradient-to-b from-[#F5EEE6]/90 via-[#F0E6DC]/55 to-[#FBF8F4]/30 px-4 pt-5 pb-3 flex items-center justify-center">
                {imageFailed ? (
                  <div className="w-full py-16 flex flex-col items-center justify-center p-8 text-center">
                    <span className="font-serif text-lg text-[#292019]">
                      Handcrafted Black Crystal Necklace
                    </span>
                    <span className="mt-2 text-xs text-[#78695D]">
                      {image.caption}
                    </span>
                  </div>
                ) : (
                  <div ref={heroParallaxRef} className="w-full flex items-center justify-center will-change-transform">
                    <img
                      src={image.src}
                      alt={image.alt}
                      width={738}
                      height={1127}
                      loading="eager"
                      fetchPriority="high"
                      referrerPolicy="no-referrer"
                      onError={() => setImageFailed(true)}
                      className="hero-media-img h-[330px] sm:h-[400px] lg:h-[470px] w-auto max-w-full object-contain object-center select-none drop-shadow-[0_22px_32px_rgba(41,32,25,0.14)] will-change-transform"
                    />
                  </div>
                )}
              </div>
              <figcaption className="mt-3 text-center text-xs font-medium tracking-[0.04em] text-[#78695D]">
                {image.caption}
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
