import { validateNewsletterEmail } from '../utils/catalog';
import { validateIndianPinCode } from '../utils/pdp';
import type { ShippingOptionConfig } from './pricingService';
import type { PaymentMethodId } from './paymentService';

export interface ContactInformationData {
  fullName: string;
  email: string;
  mobile: string;
}

export interface DeliveryAddressData {
  fullName: string;
  mobile: string;
  pinCode: string;
  houseBuilding: string;
  streetLocality: string;
  landmark: string;
  city: string;
  state: string;
  country: string;
}

export interface CheckoutFormData {
  contact: ContactInformationData;
  address: DeliveryAddressData;
  shippingMethodId: ShippingOptionConfig['id'];
  paymentMethodId: PaymentMethodId;
}

export type CheckoutValidationErrors = Partial<
  Record<
    | 'contact.fullName'
    | 'contact.email'
    | 'contact.mobile'
    | 'address.fullName'
    | 'address.mobile'
    | 'address.pinCode'
    | 'address.houseBuilding'
    | 'address.streetLocality'
    | 'address.city'
    | 'address.state'
    | 'address.country'
    | 'shippingMethodId'
    | 'paymentMethodId',
    string
  >
>;

export interface PinServiceabilityResult {
  pinCode: string;
  validFormat: boolean;
  serviceable: boolean | null;
  status: 'invalid' | 'pending-integration';
  message: string;
}

export const DEFAULT_CHECKOUT_FORM: CheckoutFormData = {
  contact: {
    fullName: '',
    email: '',
    mobile: '',
  },
  address: {
    fullName: '',
    mobile: '',
    pinCode: '',
    houseBuilding: '',
    streetLocality: '',
    landmark: '',
    city: '',
    state: '',
    country: 'India',
  },
  shippingMethodId: 'standard',
  paymentMethodId: 'upi',
};

/**
 * Validates Indian mobile numbers (10 digits starting with 6–9, accepting optional +91/0 prefix and spaces/hyphens).
 */
export function validateIndianMobile(rawMobile: string): {
  valid: boolean;
  normalized?: string;
  error?: string;
} {
  const trimmed = rawMobile.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter a mobile number.' };
  }

  const digits = trimmed.replace(/[\s\-()]/g, '').replace(/^\+91/, '').replace(/^0/, '');
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return {
      valid: false,
      error: 'Please enter a valid 10-digit Indian mobile number.',
    };
  }

  return { valid: true, normalized: digits };
}

export function validateContactInformation(
  contact: ContactInformationData,
): CheckoutValidationErrors {
  const errors: CheckoutValidationErrors = {};

  if (contact.fullName.trim().length < 2) {
    errors['contact.fullName'] = 'Please enter your full name.';
  }

  const emailCheck = validateNewsletterEmail(contact.email);
  if (!emailCheck.valid) {
    errors['contact.email'] = emailCheck.error ?? 'Please enter a valid email address.';
  }

  const mobileCheck = validateIndianMobile(contact.mobile);
  if (!mobileCheck.valid) {
    errors['contact.mobile'] = mobileCheck.error;
  }

  return errors;
}

export function validateDeliveryAddress(
  address: DeliveryAddressData,
): CheckoutValidationErrors {
  const errors: CheckoutValidationErrors = {};

  if (address.fullName.trim().length < 2) {
    errors['address.fullName'] = 'Please enter the recipient’s full name.';
  }

  const mobileCheck = validateIndianMobile(address.mobile);
  if (!mobileCheck.valid) {
    errors['address.mobile'] = mobileCheck.error;
  }

  const pinCheck = validateIndianPinCode(address.pinCode);
  if (!pinCheck.valid) {
    errors['address.pinCode'] = pinCheck.message || 'Please enter a valid 6-digit Indian PIN code.';
  }

  if (address.houseBuilding.trim().length < 2) {
    errors['address.houseBuilding'] = 'Please enter your house, flat, or building details.';
  }

  if (address.streetLocality.trim().length < 3) {
    errors['address.streetLocality'] = 'Please enter your street or locality.';
  }

  if (address.city.trim().length < 2) {
    errors['address.city'] = 'Please enter your city.';
  }

  if (address.state.trim().length < 2) {
    errors['address.state'] = 'Please enter your state.';
  }

  if (address.country.trim().length < 2) {
    errors['address.country'] = 'Please enter a destination country.';
  }

  return errors;
}

export function validateCheckoutForm(data: CheckoutFormData): {
  valid: boolean;
  errors: CheckoutValidationErrors;
} {
  const errors: CheckoutValidationErrors = {
    ...validateContactInformation(data.contact),
    ...validateDeliveryAddress(data.address),
  };

  if (!data.shippingMethodId) {
    errors.shippingMethodId = 'Please select a delivery method.';
  }

  if (!data.paymentMethodId) {
    errors.paymentMethodId = 'Please select a payment method.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatAddressSummary(address: DeliveryAddressData): string {
  const parts = [
    address.houseBuilding.trim(),
    address.streetLocality.trim(),
    address.landmark.trim() ? `Near ${address.landmark.trim()}` : '',
    `${address.city.trim()}, ${address.state.trim()} ${address.pinCode.trim()}`,
    address.country.trim(),
  ].filter(Boolean);

  return parts.join(', ');
}

/**
 * Integration interface for future Phase 6 courier PIN-code serviceability lookup.
 * Never fabricates city, state, or delivery date guarantees from a PIN code.
 */
export function checkDeliveryPinServiceability(rawPin: string): PinServiceabilityResult {
  const pinCheck = validateIndianPinCode(rawPin);
  if (!pinCheck.valid || !pinCheck.normalizedPin) {
    return {
      pinCode: rawPin.trim(),
      validFormat: false,
      serviceable: false,
      status: 'invalid',
      message: pinCheck.message || 'Please enter a valid 6-digit Indian PIN code.',
    };
  }

  return {
    pinCode: pinCheck.normalizedPin,
    validFormat: true,
    serviceable: null,
    status: 'pending-integration',
    message: `PIN ${pinCheck.normalizedPin} format verified. Live courier serviceability and delivery estimates will confirm through our configured shipping partner in Phase 6.`,
  };
}
