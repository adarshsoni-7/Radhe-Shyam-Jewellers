import { useState } from 'react';
import type { VisualGuideItem } from '../data/products';
import { SectionMotion } from './Motion/SectionMotion';

interface BrandPreviewSectionProps {
  eyebrow: string;
  heading: string;
  paragraphs: readonly string[];
  visualStudies: readonly VisualGuideItem[];
}

function StudyCard({ item }: { item: VisualGuideItem }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article className="study-card flex flex-col">
      <div className="study-card-frame aspect-[4/5] w-full overflow-hidden rounded-[14px] bg-[#FBF8F4] border border-[#E6DCD1]">
        {imageFailed ? (
          <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center bg-[#FBF8F4]">
            <span className="font-serif text-base text-[#292019]">{item.title}</span>
            <span className="mt-1 text-xs text-[#78695D]">{item.crystalDetail}</span>
          </div>
        ) : (
          <img
            src={item.image}
            alt={item.imageAlt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            style={{ objectPosition: item.objectPosition }}
            className="study-card-img h-full w-full object-cover"
          />
        )}
      </div>

      <div className="pt-4">
        <p className="text-xs font-semibold tracking-[0.04em] text-[#A96C20]">
          {item.crystalDetail}
        </p>
        <h3 className="mt-1 font-serif text-xl font-semibold text-[#292019]">{item.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#78695D]">{item.note}</p>
      </div>
    </article>
  );
}

export function BrandPreviewSection({
  eyebrow,
  heading,
  paragraphs,
  visualStudies,
}: BrandPreviewSectionProps) {
  return (
    <section className="w-full bg-[#F5EEE6] border-t border-[#E6DCD1] py-16 sm:py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <SectionMotion staggerSelector="[data-animate-item]">
          <div
            id="atelier-craft"
            className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
          >
            <div data-animate-item className="lg:col-span-5">
              <div className="flex items-center gap-3">
                <span className="h-px w-7 bg-[#C49A55]" aria-hidden="true" />
                <p className="text-[11px] font-semibold tracking-[0.2em] text-[#A96C20]">
                  {eyebrow}
                </p>
              </div>
              <h2 className="mt-4 font-serif text-[length:var(--type-section-size)] font-semibold leading-[1.15] tracking-[-0.01em] text-[#292019]">
                {heading}
              </h2>
            </div>

            <div
              data-animate-item
              className="lg:col-span-7 space-y-4 text-[length:var(--type-body-size)] font-normal leading-[1.75] text-[#292019]/82 max-w-2xl"
            >
              {paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </SectionMotion>

        <div className="my-12 lg:my-16 border-t border-[#E6DCD1]" aria-hidden="true" />

        <SectionMotion staggerSelector="[data-animate-item]">
          <div id="material-studies" className="scroll-mt-24">
            <div data-animate-item className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-serif text-[length:var(--type-subsection-size)] font-semibold text-[#292019]">
                  Material &amp; Silhouette Studies
                </h2>
                <p className="mt-2 text-[length:var(--type-body-size)] font-normal text-[#78695D]">
                  A closer look at crystal faceting, bead color, and strand proportions.
                </p>
              </div>
            </div>

            <div className="mt-8 sm:mt-10 grid grid-cols-1 md:grid-cols-3 gap-7">
              {visualStudies.map((study) => (
                <div key={study.id} data-animate-item>
                  <StudyCard item={study} />
                </div>
              ))}
            </div>
          </div>
        </SectionMotion>
      </div>
    </section>
  );
}
