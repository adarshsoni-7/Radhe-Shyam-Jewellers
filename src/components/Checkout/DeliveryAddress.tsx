import { useState } from 'react';
import { MapPin } from 'lucide-react';
import {
  checkDeliveryPinServiceability,
  type CheckoutValidationErrors,
  type ContactInformationData,
  type DeliveryAddressData,
  type PinServiceabilityResult,
} from '../../services/checkoutService';

interface DeliveryAddressProps {
  value: DeliveryAddressData;
  contact: ContactInformationData;
  errors: CheckoutValidationErrors;
  onChange: (next: DeliveryAddressData) => void;
}

export function DeliveryAddress({
  value,
  contact,
  errors,
  onChange,
}: DeliveryAddressProps) {
  const [pinStatus, setPinStatus] = useState<PinServiceabilityResult | null>(null);

  const fieldClass = (hasError: boolean) =>
    `w-full min-h-[44px] bg-[#FBF8F4] border px-3.5 text-sm text-[#292019] placeholder:text-[#78695D] focus:outline-none ${
      hasError
        ? 'border-[#8C3B2B] focus:border-[#8C3B2B]'
        : 'border-[#E6DCD1] focus:border-[#C49A55]'
    }`;

  const handleCopyContact = () => {
    onChange({
      ...value,
      fullName: contact.fullName || value.fullName,
      mobile: contact.mobile || value.mobile,
    });
  };

  const handleCheckPin = () => {
    setPinStatus(checkDeliveryPinServiceability(value.pinCode));
  };

  return (
    <section
      aria-labelledby="delivery-address-heading"
      className="bg-[#FBF8F4] border border-[#E6DCD1] p-6 sm:p-8 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 border-b border-[#E6DCD1] pb-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#C49A55]">
            STEP 02 · DELIVERY DETAILS
          </p>
          <h2
            id="delivery-address-heading"
            className="mt-1 font-serif text-2xl font-normal text-[#292019]"
          >
            Where Should We Deliver?
          </h2>
        </div>

        {(contact.fullName || contact.mobile) && (
          <button
            type="button"
            onClick={handleCopyContact}
            className="self-start sm:self-auto text-xs underline underline-offset-4 text-[#78695D] hover:text-[#292019] transition-colors cursor-pointer"
          >
            Use contact name &amp; mobile
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label
            htmlFor="checkout-address-name"
            className="block text-xs font-medium uppercase tracking-[0.12em] text-[#292019]"
          >
            Recipient Full Name <span className="text-[#8C3B2B]">*</span>
          </label>
          <input
            id="checkout-address-name"
            name="addressFullName"
            type="text"
            autoComplete="shipping name"
            required
            value={value.fullName}
            onChange={(event) => onChange({ ...value, fullName: event.target.value })}
            placeholder="Full name for delivery"
            aria-invalid={Boolean(errors['address.fullName'])}
            aria-describedby={errors['address.fullName'] ? 'err-address-name' : undefined}
            className={fieldClass(Boolean(errors['address.fullName']))}
          />
          {errors['address.fullName'] && (
            <p id="err-address-name" role="alert" className="text-xs text-[#8C3B2B]">
              {errors['address.fullName']}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="checkout-address-mobile"
            className="block text-xs font-medium uppercase tracking-[0.12em] text-[#292019]"
          >
            Delivery Mobile Number <span className="text-[#8C3B2B]">*</span>
          </label>
          <input
            id="checkout-address-mobile"
            name="addressMobile"
            type="tel"
            inputMode="tel"
            autoComplete="shipping tel"
            required
            value={value.mobile}
            onChange={(event) => onChange({ ...value, mobile: event.target.value })}
            placeholder="10-digit Indian mobile number"
            aria-invalid={Boolean(errors['address.mobile'])}
            aria-describedby={errors['address.mobile'] ? 'err-address-mobile' : undefined}
            className={fieldClass(Boolean(errors['address.mobile']))}
          />
          {errors['address.mobile'] && (
            <p id="err-address-mobile" role="alert" className="text-xs text-[#8C3B2B]">
              {errors['address.mobile']}
            </p>
          )}
        </div>

        <div className="sm:col-span-2 space-y-1.5">
          <label
            htmlFor="checkout-address-pin"
            className="block text-xs font-medium uppercase tracking-[0.12em] text-[#292019]"
          >
            PIN Code <span className="text-[#8C3B2B]">*</span>
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="checkout-address-pin"
              name="pinCode"
              type="text"
              inputMode="numeric"
              maxLength={6}
              autoComplete="shipping postal-code"
              required
              value={value.pinCode}
              onChange={(event) => {
                onChange({ ...value, pinCode: event.target.value });
                if (pinStatus) setPinStatus(null);
              }}
              placeholder="6-digit Indian PIN code (e.g. 400001)"
              aria-invalid={Boolean(errors['address.pinCode'])}
              aria-describedby={errors['address.pinCode'] ? 'err-address-pin' : 'pin-helper-note'}
              className={`flex-1 ${fieldClass(Boolean(errors['address.pinCode']))}`}
            />
            <button
              type="button"
              onClick={handleCheckPin}
              className="min-h-[44px] px-5 border border-[#292019] text-xs font-medium uppercase tracking-[0.12em] text-[#292019] hover:bg-[#F5EEE6] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
            >
              Verify PIN Format
            </button>
          </div>
          {errors['address.pinCode'] && (
            <p id="err-address-pin" role="alert" className="text-xs text-[#8C3B2B]">
              {errors['address.pinCode']}
            </p>
          )}
          {pinStatus ? (
            <p
              role={pinStatus.validFormat ? 'status' : 'alert'}
              className={`flex items-start gap-2 text-xs leading-relaxed pt-1 ${
                pinStatus.validFormat ? 'text-[#292019]' : 'text-[#8C3B2B]'
              }`}
            >
              <MapPin size={14} strokeWidth={1.6} className="mt-0.5 shrink-0 text-[#C49A55]" />
              <span>{pinStatus.message}</span>
            </p>
          ) : (
            <p id="pin-helper-note" className="text-xs text-[#78695D]">
              Enter your city and state accurately below; courier serviceability will be confirmed
              through our configured delivery partner.
            </p>
          )}
        </div>

        <div className="sm:col-span-2 space-y-1.5">
          <label
            htmlFor="checkout-address-house"
            className="block text-xs font-medium uppercase tracking-[0.12em] text-[#292019]"
          >
            House Number / Flat / Building <span className="text-[#8C3B2B]">*</span>
          </label>
          <input
            id="checkout-address-house"
            name="houseBuilding"
            type="text"
            autoComplete="shipping address-line1"
            required
            value={value.houseBuilding}
            onChange={(event) => onChange({ ...value, houseBuilding: event.target.value })}
            placeholder="Flat no., floor, building name"
            aria-invalid={Boolean(errors['address.houseBuilding'])}
            aria-describedby={errors['address.houseBuilding'] ? 'err-address-house' : undefined}
            className={fieldClass(Boolean(errors['address.houseBuilding']))}
          />
          {errors['address.houseBuilding'] && (
            <p id="err-address-house" role="alert" className="text-xs text-[#8C3B2B]">
              {errors['address.houseBuilding']}
            </p>
          )}
        </div>

        <div className="sm:col-span-2 space-y-1.5">
          <label
            htmlFor="checkout-address-street"
            className="block text-xs font-medium uppercase tracking-[0.12em] text-[#292019]"
          >
            Street / Locality <span className="text-[#8C3B2B]">*</span>
          </label>
          <input
            id="checkout-address-street"
            name="streetLocality"
            type="text"
            autoComplete="shipping address-line2"
            required
            value={value.streetLocality}
            onChange={(event) => onChange({ ...value, streetLocality: event.target.value })}
            placeholder="Street name, area, or neighborhood"
            aria-invalid={Boolean(errors['address.streetLocality'])}
            aria-describedby={errors['address.streetLocality'] ? 'err-address-street' : undefined}
            className={fieldClass(Boolean(errors['address.streetLocality']))}
          />
          {errors['address.streetLocality'] && (
            <p id="err-address-street" role="alert" className="text-xs text-[#8C3B2B]">
              {errors['address.streetLocality']}
            </p>
          )}
        </div>

        <div className="sm:col-span-2 space-y-1.5">
          <label
            htmlFor="checkout-address-landmark"
            className="block text-xs font-medium uppercase tracking-[0.12em] text-[#292019]"
          >
            Landmark <span className="text-[#78695D] font-normal normal-case">(Optional)</span>
          </label>
          <input
            id="checkout-address-landmark"
            name="landmark"
            type="text"
            value={value.landmark}
            onChange={(event) => onChange({ ...value, landmark: event.target.value })}
            placeholder="Nearby landmark for smoother delivery"
            className={fieldClass(false)}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="checkout-address-city"
            className="block text-xs font-medium uppercase tracking-[0.12em] text-[#292019]"
          >
            City <span className="text-[#8C3B2B]">*</span>
          </label>
          <input
            id="checkout-address-city"
            name="city"
            type="text"
            autoComplete="shipping address-level2"
            required
            value={value.city}
            onChange={(event) => onChange({ ...value, city: event.target.value })}
            placeholder="City"
            aria-invalid={Boolean(errors['address.city'])}
            aria-describedby={errors['address.city'] ? 'err-address-city' : undefined}
            className={fieldClass(Boolean(errors['address.city']))}
          />
          {errors['address.city'] && (
            <p id="err-address-city" role="alert" className="text-xs text-[#8C3B2B]">
              {errors['address.city']}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="checkout-address-state"
            className="block text-xs font-medium uppercase tracking-[0.12em] text-[#292019]"
          >
            State <span className="text-[#8C3B2B]">*</span>
          </label>
          <input
            id="checkout-address-state"
            name="state"
            type="text"
            autoComplete="shipping address-level1"
            required
            value={value.state}
            onChange={(event) => onChange({ ...value, state: event.target.value })}
            placeholder="State"
            aria-invalid={Boolean(errors['address.state'])}
            aria-describedby={errors['address.state'] ? 'err-address-state' : undefined}
            className={fieldClass(Boolean(errors['address.state']))}
          />
          {errors['address.state'] && (
            <p id="err-address-state" role="alert" className="text-xs text-[#8C3B2B]">
              {errors['address.state']}
            </p>
          )}
        </div>

        <div className="sm:col-span-2 space-y-1.5">
          <label
            htmlFor="checkout-address-country"
            className="block text-xs font-medium uppercase tracking-[0.12em] text-[#292019]"
          >
            Country <span className="text-[#8C3B2B]">*</span>
          </label>
          <input
            id="checkout-address-country"
            name="country"
            type="text"
            autoComplete="shipping country-name"
            required
            value={value.country}
            onChange={(event) => onChange({ ...value, country: event.target.value })}
            aria-invalid={Boolean(errors['address.country'])}
            aria-describedby={errors['address.country'] ? 'err-address-country' : undefined}
            className={fieldClass(Boolean(errors['address.country']))}
          />
          {errors['address.country'] && (
            <p id="err-address-country" role="alert" className="text-xs text-[#8C3B2B]">
              {errors['address.country']}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
