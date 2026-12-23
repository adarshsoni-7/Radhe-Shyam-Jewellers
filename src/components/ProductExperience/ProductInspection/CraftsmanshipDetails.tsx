import type { InspectionCategoryData } from './inspectionData';
import { InspectionFactsList } from './CrystalClarity';

export function CraftsmanshipDetails({ category }: { category: InspectionCategoryData }) {
  return (
    <div>
      <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#C49A55]">
        CHAIN &amp; CRAFTSMANSHIP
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
