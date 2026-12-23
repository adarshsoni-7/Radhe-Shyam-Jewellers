import { ShieldCheck } from 'lucide-react';
import {
  PAYMENT_METHOD_OPTIONS,
  type PaymentMethodId,
} from '../../services/paymentService';

interface PaymentMethodProps {
  selectedId: PaymentMethodId;
  error?: string;
  onChange: (id: PaymentMethodId) => void;
}

export function PaymentMethod({
  selectedId,
  error,
  onChange,
}: PaymentMethodProps) {
  const supportedOptions = PAYMENT_METHOD_OPTIONS.filter((option) => option.supported);

  return (
    <section
      aria-labelledby="payment-method-heading"
      className="bg-[#FBF8F4] border border-[#E6DCD1] p-6 sm:p-8 space-y-5"
    >
      <div className="border-b border-[#E6DCD1] pb-4">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#C49A55]">
          STEP 04 · PAYMENT PREFERENCE
        </p>
        <h2
          id="payment-method-heading"
          className="mt-1 font-serif text-2xl font-normal text-[#292019]"
        >
          Payment Method
        </h2>
      </div>

      <fieldset className="space-y-3">
        <legend className="sr-only">Choose a payment method</legend>
        {supportedOptions.map((option) => {
          const isSelected = option.id === selectedId;
          return (
            <label
              key={option.id}
              className={`flex items-start gap-4 p-4 border transition-colors cursor-pointer ${
                isSelected
                  ? 'border-[#292019] bg-[#F5EEE6]/65'
                  : 'border-[#E6DCD1] bg-[#FBF8F4] hover:border-[#C49A55]'
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value={option.id}
                checked={isSelected}
                onChange={() => onChange(option.id)}
                className="mt-1 h-4 w-4 accent-[#292019] cursor-pointer"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-sm text-[#292019]">{option.label}</span>
                  {option.providerHandled && (
                    <span className="text-[10px] uppercase tracking-[0.14em] text-[#78695D]">
                      Secure Gateway
                    </span>
                  )}
                </div>
                <p className="text-xs leading-relaxed text-[#78695D]">{option.subtitle}</p>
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

      <div className="bg-[#F5EEE6]/60 border border-[#E6DCD1] p-4 flex items-start gap-3">
        <ShieldCheck size={17} strokeWidth={1.6} className="mt-0.5 shrink-0 text-[#C49A55]" />
        <div className="space-y-1 text-xs leading-relaxed text-[#78695D]">
          <p className="font-medium text-[#292019]">
            PCI-Compliant Gateway Integration Pending (Phase 6)
          </p>
          <p>
            For your security, this storefront never collects or stores card numbers, CVVs, UPI
            PINs, or banking credentials. Live payment authorization will open through our verified
            payment provider once Phase 6 backend integration is active.
          </p>
        </div>
      </div>
    </section>
  );
}
