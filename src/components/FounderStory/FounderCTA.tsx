import { Button } from '../Button';
import { useSmoothScroll } from '../Motion/AnimationProvider';

interface FounderCTAProps {
  heading: string;
  description: string;
  buttonLabel: string;
  buttonHref: string;
}

export function FounderCTA({
  heading,
  description,
  buttonLabel,
  buttonHref,
}: FounderCTAProps) {
  const { scrollToElement } = useSmoothScroll();

  return (
    <div className="w-full bg-[#FBF8F4] py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-10">
      <div className="max-w-2xl mx-auto text-center">
        <h3 className="font-serif text-[length:var(--type-section-size)] font-semibold tracking-[-0.01em] text-[#292019]">
          {heading}
        </h3>
        <p className="mt-4 text-[length:var(--type-body-size)] font-normal leading-relaxed text-[#78695D]">{description}</p>
        <div className="mt-8">
          <Button
            href={buttonHref}
            variant="primary"
            size="lg"
            onClick={(event) => {
              if (!buttonHref.startsWith('#')) return;
              event.preventDefault();
              scrollToElement(buttonHref.slice(1));
            }}
          >
            {buttonLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
