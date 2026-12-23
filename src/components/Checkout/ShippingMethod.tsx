import { Truck } from 'lucide-react';
import {
  CONFIGURED_SHIPPING_METHODS,
  type ShippingOptionConfig,
} from '../../services/pricingService';

interface ShippingMethodProps {
  selectedId: ShippingOptionConfig['id'];
  error?: string;
  onChange: (id: ShippingOptionConfig['id']) => void;
}

export function ShippingMethod({
  selectedId,
  error,
  onChange,
}: ShippingMethodProps) {
  const supportedMethods = CONFIGURED_SHIPPING_METHODS.filter((method) => method.supported);

  return (
    <section
      aria-labelledby="shipping-method-heading"
      className="bg-[#FBF8F4] border border-[#E6DCD1] p-6 sm:p-8 space-y-5"
    >
      <div className="border-b border-[#E6DCD1] pb-4">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#C49A55]">
          STEP 03 · DISPATCH
        </p>
        <h2
          id="shipping-method-heading"
          className="mt-1 font-serif text-2xl font-normal text-[#292019]"
        >
          Shipping Method
        </h2>
      </div>

      <fieldset className="space-y-3">
        <legend className="sr-only">Choose a delivery method</legend>
        {supportedMethods.map((method) => {
          const isSelected = method.id === selectedId;
          return (
            <label
              key={method.id}
              className={`flex items-start gap-4 p-4 border transition-colors cursor-pointer ${
                isSelected
                  ? 'border-[#292019] bg-[#F5EEE6]/65'
                  : 'border-[#E6DCD1] bg-[#FBF8F4] hover:border-[#C49A55]'
              }`}
            >
              <input
                type="radio"
                name="shippingMethod"
                value={method.id}
                checked={isSelected}
                onChange={() => onChange(method.id)}
                className="mt-1 h-4 w-4 accent-[#292019] cursor-pointer"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-medium text-sm text-[#292019]">{method.name}</span>
                  <span className="text-sm font-medium tabular-nums text-[#292019]">
                    {method.priceDisplay}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#78695D]">{method.description}</p>
                <p className="inline-flex items-center gap-1.5 text-[11px] text-[#78695D] pt-0.5">
                  <Truck size={13} strokeWidth={1.6} className="text-[#C49A55] shrink-0" />
                  <span>{method.windowNote}</span>
                </p>
              </div>
            </label>
          );
        })}
      </fieldset>

      {error && (
        <p role="alert" className="text-xs text-[#8C3B2B]">
          {error}
        </p>
      )}
    </section>
  );
}
