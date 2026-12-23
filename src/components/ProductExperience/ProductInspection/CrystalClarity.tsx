import type { InspectionCategoryData } from './inspectionData';

interface InspectionDetailPanelProps {
  category: InspectionCategoryData;
}

export function InspectionFactsList({ category }: InspectionDetailPanelProps) {
  return (
    <dl className="mt-6 divide-y divide-[#E6DCD1] border-t border-b border-[#E6DCD1]">
      {category.facts.map((fact) => (
        <div key={fact.label} className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-4">
          <dt className="sm:col-span-4 text-[11px] font-medium uppercase tracking-[0.14em] text-[#78695D]">
            {fact.label}
          </dt>
          <dd className="sm:col-span-8 text-sm leading-relaxed text-[#292019]">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function CrystalClarity({ category }: InspectionDetailPanelProps) {
  return (
    <div>
      <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#C49A55]">
        CRYSTAL CLARITY
      </p>
      <h3 className="mt-2 font-serif text-2xl sm:text-3xl font-normal text-[#292019]">
        {category.title}
      </h3>
      <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#78695D]">
        {category.description}
      </p>
      <InspectionFactsList category={category} />
    </div>
  );
}
