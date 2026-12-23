import { useRef, useState } from 'react';
import { useSubtleParallax } from '../../hooks/useScrollAnimations';
import { ImageViewer } from './ImageViewer';
import { QualityStandard } from './QualityStandard';
import { ViewDescription } from './ViewDescription';
import { ViewSelector } from './ViewSelector';
import {
  VISUAL_EXCELLENCE_CONTENT,
  VISUAL_VIEWS,
  getVisualViewById,
  type VisualViewId,
} from './visualData';

export function VisualExcellence() {
  const [activeViewId, setActiveViewId] = useState<VisualViewId>('macro');
  const activeView = getVisualViewById(VISUAL_VIEWS, activeViewId);
  const viewerParallaxRef = useRef<HTMLDivElement | null>(null);

  useSubtleParallax(viewerParallaxRef, { yPercentRange: 2.5 });

  return (
    <section
      id="visual-guide"
      aria-labelledby="visual-excellence-heading"
      className="scroll-mt-20 w-full bg-[#FBF8F4] border-t border-[#E6DCD1] py-16 sm:py-20 lg:py-24 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        {/* Compact Editorial Section Introduction */}
        <div data-animate-item className="max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center gap-3">
            <span className="h-px w-7 bg-[#C49A55]" aria-hidden="true" />
            <p className="text-[11px] sm:text-xs font-medium tracking-[0.22em] text-[#78695D]">
              {VISUAL_EXCELLENCE_CONTENT.intro.eyebrow}
            </p>
            <span className="h-px w-7 bg-[#C49A55]" aria-hidden="true" />
          </div>

          <h2
            id="visual-excellence-heading"
            className="mt-4 font-serif text-[length:var(--type-section-size)] font-semibold leading-[1.16] tracking-[-0.015em] text-[#292019]"
          >
            {VISUAL_EXCELLENCE_CONTENT.intro.heading}
          </h2>

          <p className="mt-4 text-[length:var(--type-body-size)] font-normal leading-[1.7] text-[#78695D]">
            {VISUAL_EXCELLENCE_CONTENT.intro.description}
          </p>
        </div>

        {/* Two-Column Interactive Presentation (60% Viewer Left / 40% Editorial Panel Right on Desktop) */}
        <div className="mt-10 sm:mt-12 lg:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column (~60%): Controls + Multi-Angle Viewer (reordered on mobile: Image -> Controls) */}
          <div
            ref={viewerParallaxRef}
            data-animate-item
            className="lg:col-span-7 flex flex-col gap-5"
          >
            <div className="order-2 lg:order-1">
              <ViewSelector
                views={VISUAL_VIEWS}
                activeViewId={activeViewId}
                onSelectView={setActiveViewId}
              />
            </div>

            <div className="order-1 lg:order-2">
              <ImageViewer
                views={VISUAL_VIEWS}
                activeView={activeView}
                onSelectView={setActiveViewId}
              />
            </div>
          </div>

          {/* Right Column (~40%): Perspective Copy & Mode Breakdown */}
          <div data-animate-item className="lg:col-span-5 lg:pt-14">
            <ViewDescription
              identifier={VISUAL_EXCELLENCE_CONTENT.editorialPanel.identifier}
              mainHeading={VISUAL_EXCELLENCE_CONTENT.editorialPanel.heading}
              supportingParagraph={
                VISUAL_EXCELLENCE_CONTENT.editorialPanel.supportingParagraph
              }
              ctaLabel={VISUAL_EXCELLENCE_CONTENT.editorialPanel.ctaLabel}
              ctaHref={VISUAL_EXCELLENCE_CONTENT.editorialPanel.ctaHref}
              views={VISUAL_VIEWS}
              activeView={activeView}
              onSelectView={setActiveViewId}
            />
          </div>
        </div>

        {/* Full-Width Quality Standard Editorial Statement */}
        <div data-animate-item>
          <QualityStandard
            eyebrow={VISUAL_EXCELLENCE_CONTENT.qualityStandard.eyebrow}
            heading={VISUAL_EXCELLENCE_CONTENT.qualityStandard.heading}
            text={VISUAL_EXCELLENCE_CONTENT.qualityStandard.text}
          />
        </div>
      </div>
    </section>
  );
}
