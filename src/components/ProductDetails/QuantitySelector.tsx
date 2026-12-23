import { Minus, Plus } from 'lucide-react';
import { clampQuantity } from '../../utils/pdp';

interface QuantitySelectorProps {
  quantity: number;
  maxQuantity: number;
  disabled?: boolean;
  onChange: (nextQuantity: number) => void;
}

export function QuantitySelector({
  quantity,
  maxQuantity,
  disabled = false,
  onChange,
}: QuantitySelectorProps) {
  const canDecrement = !disabled && quantity > 1;
  const canIncrement = !disabled && quantity < maxQuantity;

  return (
    <div className="space-y-2">
      <label
        htmlFor="pdp-quantity-value"
        className="block text-xs font-medium tracking-[0.08em] text-[#292019]"
      >
        Quantity
      </label>

      <div className="inline-flex items-center border border-[#E6DCD1] bg-[#FBF8F4]">
        <button
          type="button"
          disabled={!canDecrement}
          onClick={() => onChange(clampQuantity(quantity - 1, maxQuantity))}
          aria-label="Decrease quantity"
          className="inline-flex items-center justify-center w-11 h-11 text-[#292019] hover:bg-[#F5EEE6] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
        >
          <Minus size={15} strokeWidth={1.6} />
        </button>

        <output
          id="pdp-quantity-value"
          data-testid="pdp-quantity-value"
          aria-live="polite"
          className="w-12 text-center text-sm font-medium tabular-nums text-[#292019]"
        >
          {quantity}
        </output>

        <button
          type="button"
          disabled={!canIncrement}
          onClick={() => onChange(clampQuantity(quantity + 1, maxQuantity))}
          aria-label="Increase quantity"
          className="inline-flex items-center justify-center w-11 h-11 text-[#292019] hover:bg-[#F5EEE6] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
        >
          <Plus size={15} strokeWidth={1.6} />
        </button>
      </div>
    </div>
  );
}
