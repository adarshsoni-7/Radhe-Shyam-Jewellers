import { useEffect, useRef, useState, type FormEvent } from 'react';
import { MapPin } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import type { CartLineItem } from '../../services/cartService';
import {
  DEFAULT_CHECKOUT_FORM,
  validateCheckoutForm,
  type CheckoutFormData,
  type CheckoutValidationErrors,
} from '../../services/checkoutService';
import { createPersistedOrder } from '../../services/firestoreOrderService';
import {
  listSavedAddresses,
  saveUserAddress,
  type SavedAddressRecord,
} from '../../services/firestoreUserService';
import { createCheckoutIdempotencyKey } from '../../services/paymentService';
import type { OrderPricingSummary, ShippingOptionConfig } from '../../services/pricingService';
import { formatPrice } from '../../utils/catalog';
import { Button } from '../Button';
import { ContactInformation } from './ContactInformation';
import { DeliveryAddress } from './DeliveryAddress';
import { OrderReview } from './OrderReview';
import { PaymentMethod } from './PaymentMethod';
import { ShippingMethod } from './ShippingMethod';

interface CheckoutFormProps {
  items: readonly CartLineItem[];
  pricing: OrderPricingSummary;
  appliedCouponCode: string | null;
  shippingMethodId: ShippingOptionConfig['id'];
  onShippingMethodChange: (id: ShippingOptionConfig['id']) => void;
  onOrderCreated: (orderId: string) => void;
}

export function CheckoutForm({
  items,
  pricing,
  appliedCouponCode,
  shippingMethodId,
  onShippingMethodChange,
  onOrderCreated,
}: CheckoutFormProps) {
  const { authReady, user, profile, authLoading, authError, signInWithGoogle } = useAuth();
  const [formData, setFormData] = useState<CheckoutFormData>({
    ...DEFAULT_CHECKOUT_FORM,
    shippingMethodId,
  });
  const [savedAddresses, setSavedAddresses] = useState<SavedAddressRecord[]>([]);
  const [selectedSavedAddressId, setSelectedSavedAddressId] = useState<string>('');
  const [saveAddressToAccount, setSaveAddressToAccount] = useState(true);
  const [errors, setErrors] = useState<CheckoutValidationErrors>({});
  const [step, setStep] = useState<'details' | 'review'>('details');
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const idempotencyKeyRef = useRef<string>(createCheckoutIdempotencyKey());
  const prefilledUidRef = useRef<string | null>(null);

  // Prefill contact details & fetch saved delivery addresses for authenticated customers
  useEffect(() => {
    if (!authReady || !user || !profile) {
      setSavedAddresses([]);
      return;
    }

    if (prefilledUidRef.current !== user.uid) {
      prefilledUidRef.current = user.uid;
      setFormData((prev) => ({
        ...prev,
        contact: {
          fullName: prev.contact.fullName || profile.fullName || user.displayName || '',
          email: prev.contact.email || profile.email || user.email || '',
          mobile: prev.contact.mobile || profile.phone || '',
        },
      }));
    }

    let active = true;
    listSavedAddresses(user.uid)
      .then((addresses) => {
        if (!active) return;
        setSavedAddresses(addresses);
        const defaultAddr = addresses.find((a) => a.isDefault) ?? addresses[0];
        if (defaultAddr && !formData.address.pinCode) {
          setSelectedSavedAddressId(defaultAddr.id);
          setSaveAddressToAccount(false);
          setFormData((prev) => ({
            ...prev,
            address: {
              fullName: defaultAddr.fullName,
              mobile: defaultAddr.mobile,
              pinCode: defaultAddr.pinCode,
              houseBuilding: defaultAddr.houseBuilding,
              streetLocality: defaultAddr.streetLocality,
              landmark: defaultAddr.landmark,
              city: defaultAddr.city,
              state: defaultAddr.state,
              country: defaultAddr.country,
            },
          }));
        }
      })
      .catch((error) => {
        console.error('Could not load saved addresses:', error);
      });

    return () => {
      active = false;
    };
  }, [authReady, user, profile]);

  const clearFieldError = (key: keyof CheckoutValidationErrors) => {
    if (!errors[key]) return;
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const applySavedAddress = (addr: SavedAddressRecord) => {
    setSelectedSavedAddressId(addr.id);
    setSaveAddressToAccount(false);
    setFormData((prev) => ({
      ...prev,
      address: {
        fullName: addr.fullName,
        mobile: addr.mobile,
        pinCode: addr.pinCode,
        houseBuilding: addr.houseBuilding,
        streetLocality: addr.streetLocality,
        landmark: addr.landmark,
        city: addr.city,
        state: addr.state,
        country: addr.country,
      },
    }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next['address.fullName'];
      delete next['address.mobile'];
      delete next['address.pinCode'];
      delete next['address.houseBuilding'];
      delete next['address.streetLocality'];
      delete next['address.city'];
      delete next['address.state'];
      delete next['address.country'];
      return next;
    });
  };

  const handleReviewSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const candidate: CheckoutFormData = {
      ...formData,
      shippingMethodId,
    };
    const validation = validateCheckoutForm(candidate);
    if (!validation.valid) {
      setErrors(validation.errors);
      const firstErrorField = document.querySelector<HTMLElement>('[aria-invalid="true"]');
      firstErrorField?.focus();
      return;
    }

    setErrors({});
    setOrderError(null);
    setStep('review');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlaceOrder = async () => {
    if (!user) {
      setOrderError('Please sign in with Google above to confirm and save your order.');
      return;
    }

    setSubmittingOrder(true);
    setOrderError(null);

    try {
      const checkoutSnapshot: CheckoutFormData = {
        ...formData,
        shippingMethodId,
      };

      const result = await createPersistedOrder({
        user,
        items,
        checkout: checkoutSnapshot,
        couponCode: appliedCouponCode,
        idempotencyKey: idempotencyKeyRef.current,
      });

      if (!result.ok || !result.order) {
        setOrderError(result.error ?? 'Could not complete your order right now. Please try again.');
        return;
      }

      if (saveAddressToAccount && !selectedSavedAddressId) {
        void saveUserAddress(
          user.uid,
          {
            ...checkoutSnapshot.address,
            label: savedAddresses.length === 0 ? 'Primary' : 'Saved Delivery',
            isDefault: savedAddresses.length === 0,
          },
          savedAddresses,
        ).catch((err) => {
          console.error('Optional saved-address persistence failed:', err);
        });
      }

      onOrderCreated(result.order.orderId);
    } catch (error) {
      setOrderError(
        error instanceof Error
          ? 'We could not verify and save your order right now. Please ensure you are signed in and try again.'
          : 'An unexpected error occurred while placing your order.',
      );
    } finally {
      setSubmittingOrder(false);
    }
  };

  if (step === 'review') {
    return (
      <OrderReview
        items={items}
        formData={{ ...formData, shippingMethodId }}
        pricing={pricing}
        isSignedIn={Boolean(user)}
        signedInEmail={user?.email ?? null}
        authLoading={authLoading}
        authError={authError}
        submitting={submittingOrder}
        orderError={orderError}
        onSignIn={() => {
          void signInWithGoogle();
        }}
        onBackToEdit={() => {
          setOrderError(null);
          setStep('details');
        }}
        onPlaceOrder={handlePlaceOrder}
      />
    );
  }

  const errorCount = Object.keys(errors).length;

  return (
    <form onSubmit={handleReviewSubmit} noValidate className="space-y-6">
      {errorCount > 0 && (
        <div
          role="alert"
          data-testid="checkout-error-summary"
          className="bg-[#FDF4F2] border border-[#8C3B2B]/40 px-5 py-4 text-sm text-[#8C3B2B]"
        >
          Please review and complete the {errorCount}{' '}
          {errorCount === 1 ? 'highlighted field' : 'highlighted fields'} below before continuing
          to order review.
        </div>
      )}

      <ContactInformation
        value={formData.contact}
        errors={errors}
        onChange={(contact) => {
          setFormData((prev) => ({ ...prev, contact }));
          clearFieldError('contact.fullName');
          clearFieldError('contact.email');
          clearFieldError('contact.mobile');
        }}
      />

      {user && savedAddresses.length > 0 && (
        <section
          aria-labelledby="saved-addresses-picker-heading"
          className="bg-[#F5EEE6]/55 border border-[#E6DCD1] p-5 sm:p-6 space-y-3"
        >
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#C49A55]">
            <MapPin size={14} strokeWidth={1.6} aria-hidden="true" />
            <h3 id="saved-addresses-picker-heading">Saved Delivery Addresses</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {savedAddresses.map((addr) => {
              const selected = selectedSavedAddressId === addr.id;
              return (
                <button
                  key={addr.id}
                  type="button"
                  onClick={() => applySavedAddress(addr)}
                  className={`text-left p-3.5 border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#FBF8F4] border-[#C49A55]'
                      : 'bg-[#FBF8F4]/70 border-[#E6DCD1] hover:border-[#C49A55]/60'
                  }`}
                >
                  <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#292019]">
                    {addr.label} {addr.isDefault ? '· Default' : ''}
                  </p>
                  <p className="mt-1 text-xs text-[#292019]">{addr.fullName}</p>
                  <p className="mt-0.5 text-xs text-[#78695D] line-clamp-2">
                    {addr.houseBuilding}, {addr.streetLocality}, {addr.city} — {addr.pinCode}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <DeliveryAddress
        value={formData.address}
        contact={formData.contact}
        errors={errors}
        onChange={(address) => {
          setSelectedSavedAddressId('');
          setFormData((prev) => ({ ...prev, address }));
          clearFieldError('address.fullName');
          clearFieldError('address.mobile');
          clearFieldError('address.pinCode');
          clearFieldError('address.houseBuilding');
          clearFieldError('address.streetLocality');
          clearFieldError('address.city');
          clearFieldError('address.state');
          clearFieldError('address.country');
        }}
      />

      {user && !selectedSavedAddressId && (
        <label className="flex items-center gap-3 text-xs sm:text-sm text-[#292019] cursor-pointer select-none px-1">
          <input
            type="checkbox"
            checked={saveAddressToAccount}
            onChange={(event) => setSaveAddressToAccount(event.target.checked)}
            className="w-4 h-4 accent-[#292019]"
          />
          <span>Save this delivery address to my account for future orders</span>
        </label>
      )}

      <ShippingMethod
        selectedId={shippingMethodId}
        error={errors.shippingMethodId}
        onChange={(nextId) => {
          onShippingMethodChange(nextId);
          setFormData((prev) => ({ ...prev, shippingMethodId: nextId }));
          clearFieldError('shippingMethodId');
        }}
      />

      <PaymentMethod
        selectedId={formData.paymentMethodId}
        error={errors.paymentMethodId}
        onChange={(paymentMethodId) => {
          setFormData((prev) => ({ ...prev, paymentMethodId }));
          clearFieldError('paymentMethodId');
        }}
      />

      <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-t border-[#E6DCD1]">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#78695D]">Order Total</p>
          <p className="font-serif text-2xl tabular-nums text-[#292019]">
            {formatPrice(pricing.total, pricing.currency)}
          </p>
        </div>

        <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto">
          Review Order
        </Button>
      </div>
    </form>
  );
}
