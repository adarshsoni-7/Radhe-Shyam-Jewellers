import type {
  CheckoutValidationErrors,
  ContactInformationData,
} from '../../services/checkoutService';

interface ContactInformationProps {
  value: ContactInformationData;
  errors: CheckoutValidationErrors;
  onChange: (next: ContactInformationData) => void;
}

export function ContactInformation({
  value,
  errors,
  onChange,
}: ContactInformationProps) {
  const fieldClass = (hasError: boolean) =>
    `w-full min-h-[44px] bg-[#FBF8F4] border px-3.5 text-sm text-[#292019] placeholder:text-[#78695D] focus:outline-none ${
      hasError
        ? 'border-[#8C3B2B] focus:border-[#8C3B2B]'
        : 'border-[#E6DCD1] focus:border-[#C49A55]'
    }`;

  return (
    <section
      aria-labelledby="contact-information-heading"
      className="bg-[#FBF8F4] border border-[#E6DCD1] p-6 sm:p-8 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 border-b border-[#E6DCD1] pb-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#C49A55]">
            STEP 01 · GUEST CHECKOUT
          </p>
          <h2
            id="contact-information-heading"
            className="mt-1 font-serif text-2xl font-normal text-[#292019]"
          >
            Contact Information
          </h2>
        </div>
        <p className="text-xs text-[#78695D]">No account required</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="sm:col-span-2 space-y-1.5">
          <label
            htmlFor="checkout-contact-name"
            className="block text-xs font-medium uppercase tracking-[0.12em] text-[#292019]"
          >
            Full Name <span className="text-[#8C3B2B]">*</span>
          </label>
          <input
            id="checkout-contact-name"
            name="contactFullName"
            type="text"
            autoComplete="name"
            required
            value={value.fullName}
            onChange={(event) => onChange({ ...value, fullName: event.target.value })}
            placeholder="Enter your full name"
            aria-invalid={Boolean(errors['contact.fullName'])}
            aria-describedby={errors['contact.fullName'] ? 'err-contact-name' : undefined}
            className={fieldClass(Boolean(errors['contact.fullName']))}
          />
          {errors['contact.fullName'] && (
            <p id="err-contact-name" role="alert" className="text-xs text-[#8C3B2B]">
              {errors['contact.fullName']}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="checkout-contact-email"
            className="block text-xs font-medium uppercase tracking-[0.12em] text-[#292019]"
          >
            Email Address <span className="text-[#8C3B2B]">*</span>
          </label>
          <input
            id="checkout-contact-email"
            name="contactEmail"
            type="email"
            autoComplete="email"
            required
            value={value.email}
            onChange={(event) => onChange({ ...value, email: event.target.value })}
            placeholder="you@example.com"
            aria-invalid={Boolean(errors['contact.email'])}
            aria-describedby={errors['contact.email'] ? 'err-contact-email' : undefined}
            className={fieldClass(Boolean(errors['contact.email']))}
          />
          {errors['contact.email'] && (
            <p id="err-contact-email" role="alert" className="text-xs text-[#8C3B2B]">
              {errors['contact.email']}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="checkout-contact-mobile"
            className="block text-xs font-medium uppercase tracking-[0.12em] text-[#292019]"
          >
            Mobile Number <span className="text-[#8C3B2B]">*</span>
          </label>
          <input
            id="checkout-contact-mobile"
            name="contactMobile"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            value={value.mobile}
            onChange={(event) => onChange({ ...value, mobile: event.target.value })}
            placeholder="10-digit Indian mobile number"
            aria-invalid={Boolean(errors['contact.mobile'])}
            aria-describedby={errors['contact.mobile'] ? 'err-contact-mobile' : undefined}
            className={fieldClass(Boolean(errors['contact.mobile']))}
          />
          {errors['contact.mobile'] && (
            <p id="err-contact-mobile" role="alert" className="text-xs text-[#8C3B2B]">
              {errors['contact.mobile']}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
