import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  Shield,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { Button } from '../components/Button';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { SITE_CONFIG } from '../data/siteConfig';
import { useAuth } from '../hooks/useAuth';
import { formatAddressSummary } from '../services/checkoutService';
import {
  cancelCustomerPendingOrder,
  listCustomerOrders,
  type PersistedOrderRecord,
} from '../services/firestoreOrderService';
import {
  deleteUserAddress,
  listSavedAddresses,
  saveUserAddress,
  updateUserProfile,
  type SavedAddressRecord,
} from '../services/firestoreUserService';
import {
  canCustomerCancelOrder,
  INDIAN_STATES,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  type SavedAddressInput,
} from '../services/phase6Validation';
import { formatPrice } from '../utils/catalog';
import { getAdminPath, getOrderConfirmationPath } from '../utils/router';
import { applyPageSeo } from '../utils/seo';

interface AccountPageProps {
  onNavigateHome: (hash?: string) => void;
  onNavigateOrder: (orderId: string) => void;
  onNavigateAdmin: () => void;
  onNavigateTrackOrder?: (orderId: string) => void;
  onNavigateWishlist?: () => void;
}

type AccountTab = 'profile' | 'addresses' | 'orders';

const EMPTY_ADDRESS_FORM: SavedAddressInput = {
  label: 'Home',
  fullName: '',
  mobile: '',
  pinCode: '',
  houseBuilding: '',
  streetLocality: '',
  landmark: '',
  city: '',
  state: '',
  country: 'India',
  isDefault: false,
};

export function AccountPage({
  onNavigateHome,
  onNavigateOrder,
  onNavigateAdmin,
  onNavigateTrackOrder,
  onNavigateWishlist,
}: AccountPageProps) {
  const {
    authReady,
    user,
    profile,
    isAdmin,
    authLoading,
    authError,
    signInWithGoogle,
    signOutUser,
    refreshProfile,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<AccountTab>('profile');

  // Profile form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Addresses state
  const [addresses, setAddresses] = useState<SavedAddressRecord[]>([]);
  const [addressesLoading, setAddressesLoading] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] = useState<SavedAddressInput>(EMPTY_ADDRESS_FORM);
  const [addressSaving, setAddressSaving] = useState(false);
  const [addressFeedback, setAddressFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Orders state
  const [orders, setOrders] = useState<PersistedOrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [orderFeedback, setOrderFeedback] = useState<string | null>(null);

  useEffect(() => {
    applyPageSeo({
      title: `My Account — ${SITE_CONFIG.brandName}`,
      description: 'Manage your profile, saved Indian delivery addresses, and verified crystal jewelry orders.',
      canonicalUrl: `${window.location.origin}/account`,
      ogType: 'website',
      jsonLd: null,
    });
  }, []);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName);
      setPhone(profile.phone);
    }
  }, [profile]);

  const loadAddresses = useCallback(async (uid: string) => {
    setAddressesLoading(true);
    try {
      const list = await listSavedAddresses(uid);
      setAddresses(list);
    } catch (error) {
      console.error('Failed to load addresses:', error);
    } finally {
      setAddressesLoading(false);
    }
  }, []);

  const loadOrders = useCallback(async (uid: string) => {
    setOrdersLoading(true);
    try {
      const list = await listCustomerOrders(uid);
      setOrders(list);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady || !user) {
      setAddresses([]);
      setOrders([]);
      return;
    }
    void loadAddresses(user.uid);
    void loadOrders(user.uid);
  }, [authReady, user, loadAddresses, loadOrders]);

  const handleProfileSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;
    setProfileSaving(true);
    setProfileFeedback(null);
    try {
      const result = await updateUserProfile(user.uid, { fullName, phone });
      if (!result.ok) {
        setProfileFeedback({ type: 'error', text: result.error ?? 'Could not save profile.' });
        return;
      }
      await refreshProfile();
      setProfileFeedback({ type: 'success', text: 'Your profile details have been saved.' });
    } catch {
      setProfileFeedback({
        type: 'error',
        text: 'Unable to update your profile right now. Please try again.',
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleSaveAddress = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;
    setAddressSaving(true);
    setAddressFeedback(null);
    try {
      const result = await saveUserAddress(user.uid, addressForm, addresses);
      if (!result.ok) {
        setAddressFeedback({ type: 'error', text: result.error ?? 'Invalid address details.' });
        return;
      }
      await loadAddresses(user.uid);
      setShowAddressForm(false);
      setAddressForm(EMPTY_ADDRESS_FORM);
      setAddressFeedback({ type: 'success', text: 'Delivery address saved to your account.' });
    } catch {
      setAddressFeedback({
        type: 'error',
        text: 'Unable to save this address right now. Please try again.',
      });
    } finally {
      setAddressSaving(false);
    }
  };

  const handleDeleteAddress = async (addressId: string) => {
    if (!user) return;
    setAddressFeedback(null);
    try {
      await deleteUserAddress(user.uid, addressId);
      await loadAddresses(user.uid);
      setAddressFeedback({ type: 'success', text: 'Saved address removed.' });
    } catch {
      setAddressFeedback({ type: 'error', text: 'Could not remove that address right now.' });
    }
  };

  const handleCancelOrder = async (order: PersistedOrderRecord) => {
    if (!user) return;
    setCancellingOrderId(order.orderId);
    setOrderFeedback(null);
    try {
      const result = await cancelCustomerPendingOrder(order, {
        uid: user.uid,
        email: user.email ?? '',
      });
      if (!result.ok) {
        setOrderFeedback(result.error ?? 'Unable to cancel order.');
      } else {
        await loadOrders(user.uid);
        setOrderFeedback(`Order ${order.orderNumber} has been cancelled.`);
      }
    } catch {
      setOrderFeedback('Could not update that order right now. Please try again.');
    } finally {
      setCancellingOrderId(null);
    }
  };

  if (!authReady) {
    return (
      <section className="w-full bg-[#FBF8F4] py-24 px-4 sm:px-6 lg:px-10 text-center text-sm text-[#78695D]">
        Loading your account...
      </section>
    );
  }

  if (!user) {
    return (
      <section
        aria-labelledby="account-signin-heading"
        className="w-full bg-[#FBF8F4] py-16 sm:py-24 px-4 sm:px-6 lg:px-10"
      >
        <div className="max-w-2xl mx-auto border border-[#E6DCD1] bg-[#FBF8F4] p-8 sm:p-12 space-y-8">
          <div className="space-y-3 text-center">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C49A55]">
              PRIVATE CLIENT ACCESS
            </p>
            <h1
              id="account-signin-heading"
              className="font-serif text-3xl sm:text-4xl font-normal text-[#292019]"
            >
              Sign In to Your Account.
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-[#78695D] max-w-lg mx-auto">
              Access your synchronized shopping bag, saved delivery addresses, and verified crystal
              jewelry order history using your Google account.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-y border-[#E6DCD1] py-6 text-left">
            <div className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#292019]">
                Synced Bag
              </p>
              <p className="text-xs leading-relaxed text-[#78695D]">
                Keep selected pieces and chain lengths across devices.
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#292019]">
                Address Book
              </p>
              <p className="text-xs leading-relaxed text-[#78695D]">
                Store multiple Indian delivery addresses for effortless checkout.
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#292019]">
                Verified Orders
              </p>
              <p className="text-xs leading-relaxed text-[#78695D]">
                Review itemized receipts and live atelier fulfillment status.
              </p>
            </div>
          </div>

          {authError && (
            <div
              role="alert"
              className="bg-[#FDF4F2] border border-[#8C3B2B]/40 px-4 py-3 text-xs sm:text-sm text-[#8C3B2B] text-center"
            >
              {authError}
            </div>
          )}

          <div className="flex flex-col items-center gap-4">
            <GoogleSignInButton
              label="Continue with Google"
              loading={authLoading}
              onClick={() => {
                void signInWithGoogle();
              }}
              className="w-full sm:w-auto min-w-[260px]"
            />
            <button
              type="button"
              onClick={() => onNavigateHome('collection')}
              className="text-xs uppercase tracking-[0.14em] text-[#78695D] hover:text-[#292019] transition-colors cursor-pointer"
            >
              Continue Browsing Collection
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="account-portal-heading"
      className="w-full bg-[#FBF8F4] py-10 sm:py-16 px-4 sm:px-6 lg:px-10"
    >
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Account Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6DCD1] pb-6">
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C49A55]">
              {isAdmin ? 'ATELIER ADMINISTRATOR' : 'CLIENT ACCOUNT'}
            </p>
            <h1
              id="account-portal-heading"
              className="font-serif text-3xl sm:text-4xl font-normal text-[#292019]"
            >
              Welcome, {profile?.fullName || user.displayName || 'Valued Guest'}
            </h1>
            <p className="text-xs sm:text-sm text-[#78695D]">{user.email}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {onNavigateWishlist && (
              <Button
                href="/wishlist"
                variant="secondary"
                size="sm"
                className="gap-2"
                onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
                  event.preventDefault();
                  onNavigateWishlist();
                }}
              >
                <Heart size={14} strokeWidth={1.65} aria-hidden="true" />
                <span>Wishlist</span>
              </Button>
            )}
            {isAdmin && (
              <Button
                href={getAdminPath()}
                variant="secondary"
                size="sm"
                className="gap-2"
                onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
                  event.preventDefault();
                  onNavigateAdmin();
                }}
              >
                <Shield size={14} strokeWidth={1.6} aria-hidden="true" />
                <span>Atelier Admin</span>
              </Button>
            )}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="gap-2"
              disabled={authLoading}
              onClick={() => {
                void signOutUser();
              }}
            >
              <LogOut size={14} strokeWidth={1.6} aria-hidden="true" />
              <span>Sign Out</span>
            </Button>
          </div>
        </div>

        {/* Editorial Underline Tabs */}
        <div role="tablist" aria-label="Account sections" className="flex gap-6 sm:gap-8 border-b border-[#E6DCD1] overflow-x-auto">
          {(
            [
              { id: 'profile', label: 'Profile', icon: UserIcon },
              { id: 'addresses', label: `Saved Addresses (${addresses.length})`, icon: MapPin },
              { id: 'orders', label: `Order History (${orders.length})`, icon: Package },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 pb-3.5 text-xs sm:text-sm font-medium tracking-[0.06em] whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                  selected
                    ? 'border-[#292019] text-[#292019]'
                    : 'border-transparent text-[#78695D] hover:text-[#292019]'
                }`}
              >
                <Icon size={15} strokeWidth={1.6} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <form
            onSubmit={handleProfileSubmit}
            className="max-w-xl bg-[#FBF8F4] border border-[#E6DCD1] p-6 sm:p-8 space-y-5"
          >
            <h2 className="font-serif text-2xl font-normal text-[#292019]">
              Personal Information
            </h2>

            {profileFeedback && (
              <div
                role="status"
                className={`px-4 py-3 text-xs sm:text-sm border ${
                  profileFeedback.type === 'success'
                    ? 'bg-[#F5EEE6] border-[#C49A55] text-[#292019]'
                    : 'bg-[#FDF4F2] border-[#8C3B2B]/40 text-[#8C3B2B]'
                }`}
              >
                {profileFeedback.text}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="profile-email" className="block text-xs font-medium uppercase tracking-[0.12em] text-[#78695D]">
                Verified Email
              </label>
              <input
                id="profile-email"
                type="email"
                value={user.email ?? ''}
                readOnly
                className="w-full min-h-[44px] bg-[#F5EEE6]/60 border border-[#E6DCD1] px-3.5 text-sm text-[#78695D] cursor-not-allowed"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-fullname" className="block text-xs font-medium uppercase tracking-[0.12em] text-[#292019]">
                Full Name
              </label>
              <input
                id="profile-fullname"
                type="text"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                maxLength={120}
                required
                className="w-full min-h-[44px] bg-[#FBF8F4] border border-[#E6DCD1] px-3.5 text-sm text-[#292019] focus:border-[#C49A55] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-phone" className="block text-xs font-medium uppercase tracking-[0.12em] text-[#292019]">
                Mobile Number (India)
              </label>
              <input
                id="profile-phone"
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="e.g. 9876543210"
                maxLength={24}
                className="w-full min-h-[44px] bg-[#FBF8F4] border border-[#E6DCD1] px-3.5 text-sm text-[#292019] placeholder:text-[#78695D] focus:border-[#C49A55] focus:outline-none"
              />
            </div>

            <Button type="submit" variant="primary" size="md" disabled={profileSaving}>
              {profileSaving ? 'Saving Profile...' : 'Save Profile'}
            </Button>
          </form>
        )}

        {/* Addresses Tab */}
        {activeTab === 'addresses' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-serif text-2xl font-normal text-[#292019]">
                Saved Delivery Addresses
              </h2>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="gap-1.5 self-start sm:self-auto"
                onClick={() => {
                  setAddressFeedback(null);
                  setAddressForm({
                    ...EMPTY_ADDRESS_FORM,
                    fullName: profile?.fullName ?? '',
                    mobile: profile?.phone ?? '',
                    isDefault: addresses.length === 0,
                  });
                  setShowAddressForm((prev) => !prev);
                }}
              >
                <Plus size={15} strokeWidth={1.6} aria-hidden="true" />
                <span>{showAddressForm ? 'Close Form' : 'Add New Address'}</span>
              </Button>
            </div>

            {addressFeedback && (
              <div
                role="status"
                className={`px-4 py-3 text-xs sm:text-sm border ${
                  addressFeedback.type === 'success'
                    ? 'bg-[#F5EEE6] border-[#C49A55] text-[#292019]'
                    : 'bg-[#FDF4F2] border-[#8C3B2B]/40 text-[#8C3B2B]'
                }`}
              >
                {addressFeedback.text}
              </div>
            )}

            {showAddressForm && (
              <form
                onSubmit={handleSaveAddress}
                className="bg-[#FBF8F4] border border-[#E6DCD1] p-6 sm:p-8 space-y-4"
              >
                <h3 className="font-serif text-xl text-[#292019]">
                  {addressForm.id ? 'Edit Delivery Address' : 'New Delivery Address'}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="addr-label" className="block text-xs uppercase tracking-[0.12em] text-[#78695D]">
                      Address Label
                    </label>
                    <input
                      id="addr-label"
                      type="text"
                      value={addressForm.label}
                      onChange={(e) => setAddressForm((prev) => ({ ...prev, label: e.target.value }))}
                      placeholder="Home, Office, Parents"
                      maxLength={40}
                      required
                      className="w-full min-h-[44px] bg-[#FBF8F4] border border-[#E6DCD1] px-3.5 text-sm text-[#292019] focus:border-[#C49A55] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="addr-fullname" className="block text-xs uppercase tracking-[0.12em] text-[#78695D]">
                      Recipient Full Name
                    </label>
                    <input
                      id="addr-fullname"
                      type="text"
                      value={addressForm.fullName}
                      onChange={(e) => setAddressForm((prev) => ({ ...prev, fullName: e.target.value }))}
                      maxLength={120}
                      required
                      className="w-full min-h-[44px] bg-[#FBF8F4] border border-[#E6DCD1] px-3.5 text-sm text-[#292019] focus:border-[#C49A55] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="addr-mobile" className="block text-xs uppercase tracking-[0.12em] text-[#78695D]">
                      Mobile Number
                    </label>
                    <input
                      id="addr-mobile"
                      type="tel"
                      value={addressForm.mobile}
                      onChange={(e) => setAddressForm((prev) => ({ ...prev, mobile: e.target.value }))}
                      placeholder="10-digit Indian mobile"
                      maxLength={20}
                      required
                      className="w-full min-h-[44px] bg-[#FBF8F4] border border-[#E6DCD1] px-3.5 text-sm text-[#292019] focus:border-[#C49A55] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="addr-pin" className="block text-xs uppercase tracking-[0.12em] text-[#78695D]">
                      PIN Code
                    </label>
                    <input
                      id="addr-pin"
                      type="text"
                      inputMode="numeric"
                      value={addressForm.pinCode}
                      onChange={(e) => setAddressForm((prev) => ({ ...prev, pinCode: e.target.value.replace(/\D/g, '').slice(0, 6) }))}
                      placeholder="6-digit PIN"
                      maxLength={6}
                      required
                      className="w-full min-h-[44px] bg-[#FBF8F4] border border-[#E6DCD1] px-3.5 text-sm text-[#292019] focus:border-[#C49A55] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <label htmlFor="addr-house" className="block text-xs uppercase tracking-[0.12em] text-[#78695D]">
                      Flat / House / Building
                    </label>
                    <input
                      id="addr-house"
                      type="text"
                      value={addressForm.houseBuilding}
                      onChange={(e) => setAddressForm((prev) => ({ ...prev, houseBuilding: e.target.value }))}
                      maxLength={180}
                      required
                      className="w-full min-h-[44px] bg-[#FBF8F4] border border-[#E6DCD1] px-3.5 text-sm text-[#292019] focus:border-[#C49A55] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <label htmlFor="addr-street" className="block text-xs uppercase tracking-[0.12em] text-[#78695D]">
                      Street / Area / Locality
                    </label>
                    <input
                      id="addr-street"
                      type="text"
                      value={addressForm.streetLocality}
                      onChange={(e) => setAddressForm((prev) => ({ ...prev, streetLocality: e.target.value }))}
                      maxLength={180}
                      required
                      className="w-full min-h-[44px] bg-[#FBF8F4] border border-[#E6DCD1] px-3.5 text-sm text-[#292019] focus:border-[#C49A55] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="addr-city" className="block text-xs uppercase tracking-[0.12em] text-[#78695D]">
                      City
                    </label>
                    <input
                      id="addr-city"
                      type="text"
                      value={addressForm.city}
                      onChange={(e) => setAddressForm((prev) => ({ ...prev, city: e.target.value }))}
                      maxLength={80}
                      required
                      className="w-full min-h-[44px] bg-[#FBF8F4] border border-[#E6DCD1] px-3.5 text-sm text-[#292019] focus:border-[#C49A55] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="addr-state" className="block text-xs uppercase tracking-[0.12em] text-[#78695D]">
                      State
                    </label>
                    <select
                      id="addr-state"
                      value={addressForm.state}
                      onChange={(e) => setAddressForm((prev) => ({ ...prev, state: e.target.value }))}
                      required
                      className="w-full min-h-[44px] bg-[#FBF8F4] border border-[#E6DCD1] px-3.5 text-sm text-[#292019] focus:border-[#C49A55] focus:outline-none"
                    >
                      <option value="">Select state</option>
                      {INDIAN_STATES.map((stateName) => (
                        <option key={stateName} value={stateName}>
                          {stateName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-xs sm:text-sm text-[#292019] cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={addressForm.isDefault}
                    onChange={(e) => setAddressForm((prev) => ({ ...prev, isDefault: e.target.checked }))}
                    className="w-4 h-4 accent-[#292019]"
                  />
                  <span>Set as default delivery address</span>
                </label>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Button type="submit" variant="primary" size="md" disabled={addressSaving}>
                    {addressSaving ? 'Saving...' : 'Save Delivery Address'}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    onClick={() => {
                      setShowAddressForm(false);
                      setAddressForm(EMPTY_ADDRESS_FORM);
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}

            {addressesLoading ? (
              <p className="text-sm text-[#78695D]">Loading saved addresses...</p>
            ) : addresses.length === 0 ? (
              <div className="border border-[#E6DCD1] bg-[#F5EEE6]/40 p-8 text-center space-y-2">
                <p className="font-serif text-lg text-[#292019]">No saved addresses yet.</p>
                <p className="text-xs sm:text-sm text-[#78695D]">
                  Add a delivery address now or save one during checkout for faster future orders.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="border border-[#E6DCD1] bg-[#FBF8F4] p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#C49A55]">
                          {addr.label}
                        </p>
                        {addr.isDefault && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2E6B47]">
                            <Check size={12} strokeWidth={2} aria-hidden="true" />
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-medium text-[#292019]">{addr.fullName}</p>
                      <p className="text-xs leading-relaxed text-[#78695D]">
                        {formatAddressSummary(addr)}
                      </p>
                      <p className="text-xs text-[#78695D]">Mobile: {addr.mobile}</p>
                    </div>

                    <div className="flex items-center gap-4 border-t border-[#E6DCD1] pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          setAddressForm({
                            id: addr.id,
                            label: addr.label,
                            fullName: addr.fullName,
                            mobile: addr.mobile,
                            pinCode: addr.pinCode,
                            houseBuilding: addr.houseBuilding,
                            streetLocality: addr.streetLocality,
                            landmark: addr.landmark,
                            city: addr.city,
                            state: addr.state,
                            country: addr.country,
                            isDefault: addr.isDefault,
                          });
                          setShowAddressForm(true);
                        }}
                        className="text-xs uppercase tracking-[0.12em] text-[#292019] hover:text-[#C49A55] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          void handleDeleteAddress(addr.id);
                        }}
                        className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.12em] text-[#78695D] hover:text-[#8C3B2B] cursor-pointer"
                      >
                        <Trash2 size={13} strokeWidth={1.6} aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="space-y-5">
            <h2 className="font-serif text-2xl font-normal text-[#292019]">Order History</h2>

            {orderFeedback && (
              <div
                role="status"
                className="bg-[#F5EEE6] border border-[#C49A55] px-4 py-3 text-xs sm:text-sm text-[#292019]"
              >
                {orderFeedback}
              </div>
            )}

            {ordersLoading ? (
              <p className="text-sm text-[#78695D]">Loading your order history...</p>
            ) : orders.length === 0 ? (
              <div className="border border-[#E6DCD1] bg-[#F5EEE6]/40 p-8 text-center space-y-4">
                <p className="font-serif text-xl text-[#292019]">No orders placed yet.</p>
                <p className="text-xs sm:text-sm text-[#78695D]">
                  Explore our crystal jewelry collection to place your first verified order.
                </p>
                <div className="pt-1">
                  <Button
                    href="/#collection"
                    variant="primary"
                    size="md"
                    onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
                      event.preventDefault();
                      onNavigateHome('collection');
                    }}
                  >
                    Explore Collection
                  </Button>
                </div>
              </div>
            ) : (
              <ul className="space-y-4">
                {orders.map((order) => (
                  <li
                    key={order.orderId}
                    className="border border-[#E6DCD1] bg-[#FBF8F4] p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6DCD1] pb-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.14em] text-[#C49A55]">
                          {order.orderNumber}
                        </p>
                        <p className="text-xs text-[#78695D] mt-0.5">
                          {new Intl.DateTimeFormat('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          }).format(new Date(order.orderDateIso))}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-xs">
                        <span className="font-medium text-[#292019]">
                          {ORDER_STATUS_LABELS[order.orderStatus]}
                        </span>
                        <span className="text-[#78695D]">
                          {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                        </span>
                        <span className="font-serif text-lg tabular-nums text-[#292019]">
                          {formatPrice(order.totalAmount, order.currency)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <p className="text-xs sm:text-sm text-[#292019]/85">
                        {order.items.map((item) => `${item.productName} × ${item.quantity}`).join(' · ')}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 shrink-0">
                        {canCustomerCancelOrder(order.orderStatus) && (
                          <button
                            type="button"
                            disabled={cancellingOrderId === order.orderId}
                            onClick={() => {
                              void handleCancelOrder(order);
                            }}
                            className="text-xs uppercase tracking-[0.12em] text-[#8C3B2B] hover:underline cursor-pointer disabled:opacity-50"
                          >
                            {cancellingOrderId === order.orderId ? 'Cancelling...' : 'Cancel Order'}
                          </button>
                        )}
                        {onNavigateTrackOrder && (
                          <Button
                            href={`/track-order?orderId=${encodeURIComponent(order.orderId)}`}
                            variant="action"
                            size="sm"
                            onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
                              event.preventDefault();
                              onNavigateTrackOrder(order.orderId);
                            }}
                          >
                            Track Order
                          </Button>
                        )}
                        <Button
                          href={getOrderConfirmationPath(order.orderId)}
                          variant="secondary"
                          size="sm"
                          onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
                            event.preventDefault();
                            onNavigateOrder(order.orderId);
                          }}
                        >
                          View Receipt
                        </Button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
