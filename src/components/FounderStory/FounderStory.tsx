import { SectionMotion } from '../Motion/SectionMotion';
import { BrandPhilosophy } from './BrandPhilosophy';
import { BrandStatement } from './BrandStatement';
import { FounderCTA } from './FounderCTA';
import { FounderIntroduction } from './FounderIntroduction';
import { FOUNDER_STORY_DATA } from './founderData';

export function FounderStory() {
  return (
    <section
      id="our-story"
      aria-labelledby="founder-story-heading"
      className="scroll-mt-20 w-full bg-[#FBF8F4] border-t border-[#E6DCD1]"
    >
      {/* Editorial Intro + Founder Split + Brand Philosophy */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-20 lg:py-24">
        {/* Section Introduction */}
        <SectionMotion staggerSelector="[data-animate-item]">
          <div data-animate-item className="max-w-2xl mx-auto text-center">
            <div className="inline-flex items-center gap-3">
              <span className="h-px w-7 bg-[#C49A55]" aria-hidden="true" />
              <p className="text-[11px] sm:text-xs font-medium tracking-[0.22em] text-[#78695D]">
                {FOUNDER_STORY_DATA.intro.eyebrow}
              </p>
              <span className="h-px w-7 bg-[#C49A55]" aria-hidden="true" />
            </div>

            <h2
              id="founder-story-heading"
              className="mt-4 font-serif text-[length:var(--type-section-size)] font-semibold leading-[1.15] tracking-[-0.015em] text-[#292019]"
            >
              {FOUNDER_STORY_DATA.intro.headline}
            </h2>

            <p className="mt-4 text-[length:var(--type-body-size)] font-normal leading-[1.7] text-[#78695D]">
              {FOUNDER_STORY_DATA.intro.supportingText}
            </p>
          </div>
        </SectionMotion>

        {/* Two-Column Founder Portrait & Story */}
        <SectionMotion staggerSelector="[data-animate-item]">
          <FounderIntroduction founder={FOUNDER_STORY_DATA.founder} />
        </SectionMotion>

        {/* Three-Column Brand Philosophy */}
        <SectionMotion staggerSelector="[data-animate-item]">
          <BrandPhilosophy
            eyebrow={FOUNDER_STORY_DATA.philosophy.eyebrow}
            heading={FOUNDER_STORY_DATA.philosophy.heading}
            principles={FOUNDER_STORY_DATA.philosophy.principles}
          />
        </SectionMotion>
      </div>

      {/* Full-Width Soft Beige Brand Identity Statement */}
      <SectionMotion>
        <BrandStatement
          mainStatement={FOUNDER_STORY_DATA.statement.mainStatement}
          supportingText={FOUNDER_STORY_DATA.statement.supportingText}
        />
      </SectionMotion>

      {/* Closing Collection CTA */}
      <SectionMotion>
        <FounderCTA
          heading={FOUNDER_STORY_DATA.cta.heading}
          description={FOUNDER_STORY_DATA.cta.description}
          buttonLabel={FOUNDER_STORY_DATA.cta.buttonLabel}
          buttonHref={FOUNDER_STORY_DATA.cta.buttonHref}
        />
      </SectionMotion>
    </section>
  );
}
