import { useState } from 'react';
import { hasFounderPortrait, type FounderProfileData } from './founderData';

interface FounderIntroductionProps {
  founder: FounderProfileData;
}

export function FounderIntroduction({ founder }: FounderIntroductionProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const showPhotograph = hasFounderPortrait(founder) && !imageFailed;

  return (
    <div className="mt-12 sm:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
      {/* Left Side: Founder Photography / Clearly Identified Placeholder */}
      <div data-animate-item className="lg:col-span-5">
        <figure className="w-full max-w-[460px] mx-auto lg:mx-0">
          <div className="bg-[#F5EEE6] border border-[#E6DCD1] p-3 sm:p-4">
            <div className="aspect-[4/5] w-full overflow-hidden bg-[#FBF8F4]">
              {showPhotograph && founder.photoSrc ? (
                <img
                  src={founder.photoSrc}
                  alt={founder.photoAlt}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div
                  data-testid="founder-portrait-placeholder"
                  className="h-full w-full flex flex-col items-center justify-between bg-[#F5EEE6]/70 border border-dashed border-[#C49A55]/50 px-7 py-10 text-center"
                >
                  <p className="text-[11px] font-medium tracking-[0.2em] text-[#78695D]">
                    {founder.placeholderLabel}
                  </p>

                  <div className="flex flex-col items-center max-w-[260px]">
                    {/* Restrained Minimal Crystal Facet Line Emblem */}
                    <svg
                      width="44"
                      height="56"
                      viewBox="0 0 44 56"
                      fill="none"
                      aria-hidden="true"
                      className="text-[#C49A55]"
                    >
                      <polygon
                        points="22,2 40,18 33,54 11,54 4,18"
                        stroke="currentColor"
                        strokeWidth="1"
                      />
                      <line x1="22" y1="2" x2="22" y2="54" stroke="currentColor" strokeWidth="0.75" opacity="0.6" />
                      <line x1="4" y1="18" x2="40" y2="18" stroke="currentColor" strokeWidth="0.75" opacity="0.6" />
                      <line x1="22" y1="2" x2="11" y2="54" stroke="currentColor" strokeWidth="0.6" opacity="0.35" />
                      <line x1="22" y1="2" x2="33" y2="54" stroke="currentColor" strokeWidth="0.6" opacity="0.35" />
                    </svg>

                    <p className="mt-6 font-serif text-xl text-[#292019]">
                      {founder.placeholderTitle}
                    </p>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#78695D]">
                      {founder.placeholderNote}
                    </p>
                  </div>

                  <p className="text-[11px] tracking-[0.14em] text-[#78695D]/85">
                    4 : 5 EDITORIAL PORTRAIT
                  </p>
                </div>
              )}
            </div>
          </div>
        </figure>
      </div>

      {/* Right Side: Founder Story & Signature */}
      <div data-animate-item className="lg:col-span-7 max-w-xl">
        <div className="flex items-center gap-3">
          <span className="h-px w-7 bg-[#C49A55]" aria-hidden="true" />
          <p className="text-[11px] font-medium tracking-[0.22em] text-[#78695D]">
            {founder.eyebrow}
          </p>
        </div>

        <h3 className="mt-4 font-serif text-[length:var(--type-subsection-size)] leading-[1.22] font-semibold tracking-[-0.01em] text-[#292019]">
          {founder.heading}
        </h3>

        <div className="mt-6 space-y-4 text-[length:var(--type-body-size)] font-normal leading-[1.78] text-[#292019]/80">
          {founder.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        {/* Founder Handwritten-Style Signature */}
        <div className="mt-8 pt-6 border-t border-[#E6DCD1]">
          <p className="text-sm italic font-serif text-[#78695D]">
            {founder.closingSignOff}
          </p>
          <p
            data-testid="founder-signature"
            style={{ fontFamily: 'var(--font-signature)' }}
            className="mt-1.5 text-3xl sm:text-[2.25rem] font-semibold italic leading-tight tracking-[0.01em] text-[#292019]"
          >
            {founder.founderName}
          </p>
          <p className="mt-3 text-xs leading-relaxed text-[#78695D]">
            {founder.sampleStoryNotice}
          </p>
        </div>
      </div>
    </div>
  );
}
