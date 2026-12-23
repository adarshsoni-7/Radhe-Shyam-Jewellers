import { BrandPrinciple } from './BrandPrinciple';
import type { BrandPrincipleItem } from './founderData';

interface BrandPhilosophyProps {
  eyebrow: string;
  heading: string;
  principles: readonly BrandPrincipleItem[];
}

export function BrandPhilosophy({
  eyebrow,
  heading,
  principles,
}: BrandPhilosophyProps) {
  return (
    <div className="mt-20 sm:mt-24 pt-16 sm:pt-20 border-t border-[#E6DCD1]">
      <div data-animate-item className="max-w-xl">
        <div className="flex items-center gap-3">
          <span className="h-px w-7 bg-[#C49A55]" aria-hidden="true" />
          <p className="text-[11px] font-medium tracking-[0.22em] text-[#78695D]">
            {eyebrow}
          </p>
        </div>

        <h3 className="mt-3.5 font-serif text-[length:var(--type-subsection-size)] font-semibold tracking-[-0.01em] text-[#292019]">
          {heading}
        </h3>
      </div>

      <div
        data-testid="brand-principles-grid"
        className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10"
      >
        {principles.map((principle, index) => (
          <div key={principle.id} data-animate-item>
            <BrandPrinciple principle={principle} index={index} />
          </div>
        ))}
      </div>
    </div>
  );
}
