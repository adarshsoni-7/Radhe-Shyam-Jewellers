import type { ProductVariantGroup } from '../../data/products';
import { formatPrice } from '../../utils/catalog';
import type { SelectedVariantsMap } from '../../utils/pdp';

interface ProductVariantsProps {
  variants: readonly ProductVariantGroup[];
  selectedVariants: SelectedVariantsMap;
  currency: string;
  onSelectOption: (groupId: string, optionId: string) => void;
}

export function ProductVariants({
  variants,
  selectedVariants,
  currency,
  onSelectOption,
}: ProductVariantsProps) {
  if (variants.length === 0) {
    return null;
  }

  return (
    <div className="space-y-5">
      {variants.map((group) => {
        const selectedOptionId = selectedVariants[group.id];
        const selectedOption = group.options.find((opt) => opt.id === selectedOptionId);

        return (
          <fieldset key={group.id} className="space-y-2.5">
            <legend className="flex items-center justify-between w-full text-xs tracking-[0.08em]">
              <span className="font-medium text-[#292019]">
                {group.name}
                {group.required && (
                  <span className="text-[#78695D] font-normal ml-1.5">(Required)</span>
                )}
              </span>
              {selectedOption && (
                <span className="text-[#78695D]">{selectedOption.label}</span>
              )}
            </legend>

            <div className="flex flex-wrap gap-2">
              {group.options.map((option) => {
                const isSelected = selectedOptionId === option.id;
                const priceDelta =
                  option.priceAdjustment && option.priceAdjustment > 0
                    ? ` (+${formatPrice(option.priceAdjustment, currency)})`
                    : '';

                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={!option.available}
                    onClick={() => onSelectOption(group.id, option.id)}
                    aria-pressed={isSelected}
                    aria-label={
                      option.available
                        ? `${group.name}: ${option.label}${priceDelta}`
                        : `${group.name}: ${option.label} (Unavailable)`
                    }
                    className={[
                      'min-h-[42px] px-3.5 py-2 text-xs font-medium border transition-colors duration-200 whitespace-nowrap shrink-0',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] focus-visible:ring-offset-1 focus-visible:ring-offset-[#FBF8F4]',
                      !option.available
                        ? 'border-[#E6DCD1] bg-[#F5EEE6]/45 text-[#78695D]/65 line-through cursor-not-allowed'
                        : isSelected
                          ? 'border-[#292019] bg-[#292019] text-[#FBF8F4] cursor-pointer'
                          : 'border-[#E6DCD1] bg-[#FBF8F4] text-[#292019] hover:border-[#C49A55] cursor-pointer',
                    ].join(' ')}
                  >
                    {option.label}
                    {priceDelta && (
                      <span
                        className={
                          isSelected ? 'text-[#FBF8F4]/80' : 'text-[#78695D]'
                        }
                      >
                        {priceDelta}
                      </span>
                    )}
                    {!option.available && (
                      <span className="ml-1.5 no-underline text-[10px] tracking-[0.04em]">
                        · Unavailable
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
