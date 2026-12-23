import type { Product } from '../../data/products';

interface ProductSpecificationsProps {
  product: Product;
}

export function ProductSpecifications({ product }: ProductSpecificationsProps) {
  const specRows: { label: string; value: string }[] = [
    { label: 'Crystal Type', value: product.specifications.crystalType ?? '' },
    { label: 'Material', value: product.specifications.material ?? '' },
    { label: 'Chain Length', value: product.specifications.chainLength ?? '' },
    { label: 'Pendant Dimensions', value: product.specifications.pendantSize ?? '' },
    { label: 'Weight', value: product.specifications.weight ?? '' },
    { label: 'Closure Type', value: product.specifications.closureType ?? '' },
    { label: 'Finish', value: product.specifications.finish ?? '' },
    { label: 'Included Accessories', value: product.specifications.includedAccessories ?? '' },
  ].filter((row) => row.value.trim().length > 0);

  return (
    <section
      aria-labelledby="pdp-editorial-details-heading"
      className="mt-16 sm:mt-20 pt-14 sm:pt-16 border-t border-[#E6DCD1]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Editorial Description Blocks */}
        <div className="lg:col-span-7 space-y-8">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-7 bg-[#C49A55]" aria-hidden="true" />
              <p className="text-[11px] font-medium tracking-[0.2em] text-[#78695D]">
                PIECE OVERVIEW
              </p>
            </div>
            <h2
              id="pdp-editorial-details-heading"
              className="mt-3 font-serif text-2xl sm:text-3xl font-normal text-[#292019]"
            >
              Craft, Material &amp; Character
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-[1.75] text-[#292019]/80">
              {product.overview}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6 border-t border-[#E6DCD1]">
            <div className="space-y-3">
              <h3 className="font-serif text-lg text-[#292019]">Crystal Details</h3>
              <dl className="space-y-2.5 text-sm leading-relaxed">
                <div>
                  <dt className="text-xs tracking-[0.06em] text-[#78695D]">Crystal</dt>
                  <dd className="text-[#292019] mt-0.5">{product.crystalDetails.name}</dd>
                </div>
                <div>
                  <dt className="text-xs tracking-[0.06em] text-[#78695D]">Palette</dt>
                  <dd className="text-[#292019] mt-0.5">{product.crystalDetails.color}</dd>
                </div>
                <div>
                  <dt className="text-xs tracking-[0.06em] text-[#78695D]">Appearance</dt>
                  <dd className="text-[#78695D] mt-0.5">
                    {product.crystalDetails.appearance}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs tracking-[0.06em] text-[#78695D]">Character</dt>
                  <dd className="text-[#78695D] mt-0.5">
                    {product.crystalDetails.characteristics}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="space-y-3">
              <h3 className="font-serif text-lg text-[#292019]">Design Details</h3>
              <p className="text-sm leading-[1.75] text-[#78695D]">
                {product.designDetails}
              </p>
            </div>
          </div>
        </div>

        {/* Factual Materials & Specifications Table */}
        <div className="lg:col-span-5 bg-[#F5EEE6]/70 border border-[#E6DCD1] p-6 sm:p-8">
          <h3 className="font-serif text-xl text-[#292019]">Materials &amp; Specifications</h3>
          <p className="mt-1.5 text-xs text-[#78695D]">
            Verified specifications recorded for this piece.
          </p>

          <dl className="mt-6 divide-y divide-[#E6DCD1] text-sm">
            {specRows.map((row) => (
              <div
                key={row.label}
                className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4"
              >
                <dt className="text-xs tracking-[0.06em] text-[#78695D] shrink-0">
                  {row.label}
                </dt>
                <dd className="text-[#292019] sm:text-right">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
