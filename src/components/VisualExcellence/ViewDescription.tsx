import { Button } from '../Button';
import { useSmoothScroll } from '../Motion/AnimationProvider';
import type { VisualViewId, VisualViewMode } from './visualData';

interface ViewDescriptionProps {
  identifier: string;
  mainHeading: string;
  supportingParagraph: string;
  ctaLabel: string;
  ctaHref: string;
  views: readonly VisualViewMode[];
  activeView: VisualViewMode;
  onSelectView: (viewId: VisualViewId) => void;
}

export function ViewDescription({
  identifier,
  mainHeading,
  supportingParagraph,
  ctaLabel,
  ctaHref,
  views,
  activeView,
  onSelectView,
}: ViewDescriptionProps) {
  const { scrollToElement } = useSmoothScroll();

  return (
    <div className="flex flex-col">
      {/* Desktop Editorial Heading & Intro */}
      <div className="hidden lg:block">
        <p className="text-[11px] font-medium tracking-[0.18em] text-[#78695D]">
          {identifier}
        </p>

        <h3 className="mt-3 font-serif text-[length:var(--type-subsection-size)] leading-[1.22] font-semibold tracking-[-0.01em] text-[#292019]">
          {mainHeading}
        </h3>

        <p className="mt-4 text-[length:var(--type-body-size)] font-normal leading-[1.7] text-[#78695D]">
          {supportingParagraph}
        </p>

        <div className="my-6 h-px w-12 bg-[#C49A55]" aria-hidden="true" />
      </div>

      {/* Active View Spotlight (Updates live on mode change; leads mobile flow right below controls) */}
      <div aria-live="polite" className="space-y-2.5">
        <p className="text-[11px] font-medium tracking-[0.18em] text-[#C49A55]">
          {activeView.modeLabel}
        </p>
        <h4
          data-testid="active-view-title"
          className="font-serif text-[length:var(--type-subsection-size)] font-semibold text-[#292019]"
        >
          {activeView.title}
        </h4>
        <p
          data-testid="active-view-description"
          className="text-base leading-[1.7] text-[#292019]/85"
        >
          {activeView.description}
        </p>
      </div>

      {/* Three Compact Perspective Notes */}
      <div className="mt-7 border-t border-[#E6DCD1] divide-y divide-[#E6DCD1]">
        {views.map((view, index) => {
          const isActive = view.id === activeView.id;
          const indexLabel = `0${index + 1}.`;

          return (
            <button
              key={view.id}
              type="button"
              onClick={() => onSelectView(view.id)}
              className={[
                'w-full py-3.5 text-left transition-colors duration-200 cursor-pointer flex items-baseline gap-3',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]',
                isActive ? 'text-[#292019]' : 'text-[#78695D] hover:text-[#292019]',
              ].join(' ')}
            >
              <span
                className={[
                  'text-xs font-medium tabular-nums shrink-0',
                  isActive ? 'text-[#C49A55]' : 'text-[#78695D]',
                ].join(' ')}
              >
                {indexLabel}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{view.buttonLabel}</span>
                <span className="mt-0.5 block text-xs leading-relaxed text-[#78695D]">
                  {view.compactNote}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Subtle Champagne Separator & Collection CTA */}
      <div className="mt-7 flex flex-col items-start gap-5">
        <div className="h-px w-12 bg-[#C49A55] lg:hidden" aria-hidden="true" />
        <Button
          href={ctaHref}
          variant="primary"
          size="md"
          onClick={(event) => {
            if (!ctaHref.startsWith('#')) return;
            event.preventDefault();
            scrollToElement(ctaHref.slice(1));
          }}
        >
          {ctaLabel}
        </Button>
      </div>
    </div>
  );
}
