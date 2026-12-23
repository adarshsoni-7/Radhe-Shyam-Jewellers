interface BrandStatementProps {
  mainStatement: string;
  supportingText: string;
}

export function BrandStatement({
  mainStatement,
  supportingText,
}: BrandStatementProps) {
  return (
    <div className="w-full bg-[#F5EEE6] border-y border-[#E6DCD1] py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-10">
      <div className="max-w-3xl mx-auto text-center">
        {/* Subtle Crystal-Inspired Minimal Line Emblem */}
        <div className="inline-flex items-center justify-center gap-4" aria-hidden="true">
          <span className="h-px w-10 bg-[#C49A55]/70" />
          <svg
            width="18"
            height="24"
            viewBox="0 0 18 24"
            fill="none"
            className="text-[#C49A55]"
          >
            <polygon
              points="9,1 17,9 9,23 1,9"
              stroke="currentColor"
              strokeWidth="1"
            />
            <line x1="1" y1="9" x2="17" y2="9" stroke="currentColor" strokeWidth="0.75" opacity="0.65" />
          </svg>
          <span className="h-px w-10 bg-[#C49A55]/70" />
        </div>

        <blockquote className="mt-6 font-serif text-[length:var(--type-section-size)] font-semibold leading-[1.18] tracking-[-0.015em] text-[#292019]">
          {mainStatement}
        </blockquote>

        <p className="mt-5 text-[length:var(--type-body-size)] font-normal leading-[1.7] text-[#78695D] max-w-xl mx-auto">
          {supportingText}
        </p>
      </div>
    </div>
  );
}
