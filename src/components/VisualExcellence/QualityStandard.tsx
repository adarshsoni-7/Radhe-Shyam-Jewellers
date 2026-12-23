interface QualityStandardProps {
  eyebrow: string;
  heading: string;
  text: string;
}

export function QualityStandard({ eyebrow, heading, text }: QualityStandardProps) {
  return (
    <aside
      aria-labelledby="quality-standard-heading"
      className="mt-14 sm:mt-16 lg:mt-20 w-full rounded-lg bg-[#F5EEE6] border border-[#E6DCD1] px-6 py-8 sm:px-10 sm:py-10 lg:px-14 lg:py-12"
    >
      <div className="max-w-3xl mx-auto text-center">
        <div className="inline-flex items-center gap-3">
          <span className="h-px w-6 bg-[#C49A55]" aria-hidden="true" />
          <p className="text-[11px] font-medium tracking-[0.2em] text-[#78695D]">
            {eyebrow}
          </p>
          <span className="h-px w-6 bg-[#C49A55]" aria-hidden="true" />
        </div>

        <h3
          id="quality-standard-heading"
          className="mt-3.5 font-serif text-[length:var(--type-subsection-size)] font-semibold text-[#292019]"
        >
          {heading}
        </h3>

        <p className="mt-4 text-[length:var(--type-body-size)] font-normal leading-[1.75] text-[#292019]/80">
          {text}
        </p>
      </div>
    </aside>
  );
}
