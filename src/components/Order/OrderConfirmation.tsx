import { useState } from 'react';
import { Check, Clock, Lock } from 'lucide-react';
import type { OrderLookupResult } from '../../services/orderService';
import { getAccountPath, getCartPath } from '../../utils/router';
import { Button } from '../Button';
import { OrderDetails } from './OrderDetails';

interface OrderConfirmationProps {
  lookup: OrderLookupResult;
  onContinueShopping: () => void;
  onReturnToCart: () => void;
  onNavigateAccount?: () => void;
  onSignIn?: () => void;
  signingIn?: boolean;
}

export function OrderConfirmation({
  lookup,
  onContinueShopping,
  onReturnToCart,
  onNavigateAccount,
  onSignIn,
  signingIn = false,
}: OrderConfirmationProps) {
  const [showDetails, setShowDetails] = useState(true);

  if (lookup.status !== 'verified') {
    const isAuthRequired = lookup.status === 'auth-required';
    return (
      <section
        aria-labelledby="order-verification-pending-heading"
        data-testid="order-confirmation-pending"
        className="max-w-2xl mx-auto py-12 sm:py-20 text-center space-y-6"
      >
        <div className="mx-auto inline-flex items-center justify-center w-14 h-14 bg-[#F5EEE6] border border-[#C49A55]/50 text-[#C49A55]">
          {isAuthRequired ? <Lock size={22} strokeWidth={1.6} /> : <Clock size={22} strokeWidth={1.6} />}
        </div>

        <div className="space-y-3">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C49A55]">
            {isAuthRequired ? 'ACCOUNT VERIFICATION REQUIRED' : 'ORDER LOOKUP'}
          </p>
          <h1
            id="order-verification-pending-heading"
            className="font-serif text-3xl sm:text-4xl font-normal text-[#292019]"
          >
            {isAuthRequired
              ? 'Sign In to View Your Private Order.'
              : 'Order Reference Not Found.'}
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-[#78695D] max-w-xl mx-auto">
            {lookup.message}
          </p>
          {lookup.orderId && (
            <p className="text-xs uppercase tracking-[0.14em] text-[#78695D] pt-1">
              Requested Reference: <span className="text-[#292019]">{lookup.orderId}</span>
            </p>
          )}
        </div>

        <div className="pt-3 flex flex-wrap items-center justify-center gap-4">
          {isAuthRequired && onSignIn && (
            <Button
              type="button"
              variant="primary"
              size="md"
              disabled={signingIn}
              onClick={onSignIn}
            >
              {signingIn ? 'Signing in...' : 'Sign in with Google'}
            </Button>
          )}
          <Button
            href="/#collection"
            variant={isAuthRequired && onSignIn ? 'secondary' : 'primary'}
            size="md"
            onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
              event.preventDefault();
              onContinueShopping();
            }}
          >
            Continue Shopping
          </Button>
          <Button
            href={getCartPath()}
            variant="secondary"
            size="md"
            onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
              event.preventDefault();
              onReturnToCart();
            }}
          >
            Return to Cart
          </Button>
        </div>
      </section>
    );
  }

  const isPendingGateway = lookup.order.paymentStatus === 'pending-gateway';

  return (
    <section
      aria-labelledby="order-confirmed-heading"
      data-testid="order-confirmation-verified"
      className="max-w-3xl mx-auto py-12 sm:py-16 text-center space-y-8"
    >
      <div className="space-y-4">
        <div className="mx-auto inline-flex items-center justify-center w-14 h-14 bg-[#F5EEE6] border border-[#C49A55]/60 text-[#C49A55]">
          {isPendingGateway ? <Clock size={24} strokeWidth={1.7} /> : <Check size={24} strokeWidth={1.8} />}
        </div>
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C49A55]">
          {isPendingGateway ? 'ORDER RESERVED · AWAITING PAYMENT' : 'ORDER CONFIRMED'}
        </p>
        <h1
          id="order-confirmed-heading"
          className="font-serif text-3xl sm:text-5xl font-normal text-[#292019]"
        >
          {isPendingGateway ? 'Your Order Has Been Reserved.' : 'Thank You for Your Order.'}
        </h1>
        <p className="text-sm sm:text-base leading-relaxed text-[#78695D] max-w-lg mx-auto">
          {isPendingGateway
            ? 'Your chosen crystal jewelry has been saved to your account. Online payment authorization will be completed before dispatch.'
            : 'Your order is confirmed in our atelier records. We look forward to preparing and sending your chosen piece.'}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4">
        <Button
          href="/#collection"
          variant="primary"
          size="md"
          onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
            event.preventDefault();
            onContinueShopping();
          }}
        >
          Continue Shopping
        </Button>
        {onNavigateAccount && (
          <Button
            href={getAccountPath()}
            variant="secondary"
            size="md"
            onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
              event.preventDefault();
              onNavigateAccount();
            }}
          >
            View My Orders
          </Button>
        )}
        <Button
          type="button"
          variant="secondary"
          size="md"
          onClick={() => setShowDetails((prev) => !prev)}
        >
          {showDetails ? 'Hide Order Details' : 'View Order Details'}
        </Button>
      </div>

      {showDetails && <OrderDetails order={lookup.order} />}
    </section>
  );
}
