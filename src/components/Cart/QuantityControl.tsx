import { Minus, Plus } from 'lucide-react';

interface QuantityControlProps {
  quantity: number;
  maxQuantity: number;
  itemName: string;
  compact?: boolean;
  onChange: (nextQuantity: number) => void;
}

export function QuantityControl({
  quantity,
  maxQuantity,
  itemName,
  compact = false,
  onChange,
}: QuantityControlProps) {
  const canDecrease = quantity > 1;
  const canIncrease = quantity < maxQuantity;
  const buttonSize = compact ? 'w-9 h-9' : 'w-11 h-11';
  const countWidth = compact ? 'min-w-[32px] text-xs' : 'min-w-[40px] text-sm';

  return (
    <div
      className="inline-flex items-center border border-[#E6DCD1] bg-[#FBF8F4]"
      role="group"
      aria-label={`Quantity for ${itemName}`}
    >
      <button
        type="button"
        onClick={() => canDecrease && onChange(quantity - 1)}
        disabled={!canDecrease}
        aria-label={`Decrease quantity for ${itemName}`}
        className={`${buttonSize} inline-flex items-center justify-center text-[#292019] hover:bg-[#F5EEE6] transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C49A55]`}
      >
        <Minus size={14} strokeWidth={1.6} />
      </button>

      <span
        data-testid="cart-item-quantity"
        aria-live="polite"
        className={`${countWidth} text-center font-medium tabular-nums text-[#292019] select-none`}
      >
        {quantity}
      </span>

      <button
        type="button"
        onClick={() => canIncrease && onChange(quantity + 1)}
        disabled={!canIncrease}
        aria-label={`Increase quantity for ${itemName}`}
        className={`${buttonSize} inline-flex items-center justify-center text-[#292019] hover:bg-[#F5EEE6] transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C49A55]`}
      >
        <Plus size={14} strokeWidth={1.6} />
      </button>
    </div>
  );
}
