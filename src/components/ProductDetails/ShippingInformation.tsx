import { useState, type FormEvent } from 'react';
import { SITE_CONFIG } from '../../data/siteConfig';
import { validateIndianPinCode } from '../../utils/pdp';

interface ShippingInformationProps {
  onOpenPolicy: (topicId: string) => void;
}

export function ShippingInformation({ onOpenPolicy }: ShippingInformationProps) {
  const [pinCode, setPinCode] = useState('');
  const [result, setResult] = useState<{ valid: boolean; message: string } | null>(null);

  const handleCheckPin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const checked = validateIndianPinCode(pinCode);
    setResult({ valid: checked.valid, message: checked.message });
  };

  return (
    <div className="pt-5 border-t border-[#E6DCD1] space-y-5">
      {/* PIN Code Serviceability Preview */}
      <div className="space-y-2.5">
        <label
          htmlFor="pdp-pin-code"
          className="block text-xs font-medium tracking-[0.08em] text-[#292019]"
        >
          Delivery Availability (India PIN Code)
        </label>

        <form onSubmit={handleCheckPin} noValidate className="flex items-stretch gap-2">
          <input
            id="pdp-pin-code"
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={pinCode}
            onChange={(event) => {
              setPinCode(event.target.value.replace(/\D/g, ''));
              if (result) setResult(null);
            }}
            placeholder="Enter 6-digit PIN code"
            aria-invalid={result ? !result.valid : false}
            aria-describedby={result ? 'pdp-pin-feedback' : undefined}
            className="flex-1 min-w-0 min-h-[42px] bg-[#FBF8F4] border border-[#E6DCD1] px-3 text-sm tabular-nums text-[#292019] placeholder:text-[#78695D] focus:border-[#C49A55] focus:outline-none"
          />
          <button
            type="submit"
            className="min-h-[42px] px-4 border border-[#292019]/35 bg-transparent text-xs font-medium tracking-[0.08em] text-[#292019] hover:border-[#292019] hover:bg-[#F5EEE6] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
          >
            Check
          </button>
        </form>

        {result && (
          <p
            id="pdp-pin-feedback"
            data-testid="pdp-pin-feedback"
            role={result.valid ? 'status' : 'alert'}
            aria-live="polite"
            className={`text-xs leading-relaxed ${
              result.valid ? 'text-[#292019]/85' : 'text-[#8C3B2B]'
            }`}
          >
            {result.message}
          </p>
        )}
      </div>

      {/* Transparent Store Policy Reassurance */}
      <dl className="bg-[#F5EEE6]/65 border border-[#E6DCD1] px-4 py-3.5 space-y-2.5 text-xs">
        <div className="flex items-start justify-between gap-4">
          <dt className="text-[#78695D] shrink-0">Packaging</dt>
          <dd className="text-[#292019] text-right">
            {SITE_CONFIG.storePolicies.packagingNote}
          </dd>
        </div>
        <div className="flex items-start justify-between gap-4">
          <dt className="text-[#78695D] shrink-0">Shipping</dt>
          <dd className="text-right">
            <button
              type="button"
              onClick={() => onOpenPolicy('shipping')}
              className="text-[#292019] underline underline-offset-4 decoration-[#E6DCD1] hover:decoration-[#C49A55] hover:text-[#C49A55] transition-colors cursor-pointer"
            >
              View shipping policy
            </button>
          </dd>
        </div>
        <div className="flex items-start justify-between gap-4">
          <dt className="text-[#78695D] shrink-0">Returns &amp; Exchanges</dt>
          <dd className="text-right">
            <button
              type="button"
              onClick={() => onOpenPolicy('returns')}
              className="text-[#292019] underline underline-offset-4 decoration-[#E6DCD1] hover:decoration-[#C49A55] hover:text-[#C49A55] transition-colors cursor-pointer"
            >
              View exchange policy
            </button>
          </dd>
        </div>
        <div className="flex items-start justify-between gap-4">
          <dt className="text-[#78695D] shrink-0">Concierge</dt>
          <dd className="text-right">
            <button
              type="button"
              onClick={() => onOpenPolicy('contact')}
              className="text-[#292019] underline underline-offset-4 decoration-[#E6DCD1] hover:decoration-[#C49A55] hover:text-[#C49A55] transition-colors cursor-pointer"
            >
              Contact atelier
            </button>
          </dd>
        </div>
      </dl>
    </div>
  );
}
