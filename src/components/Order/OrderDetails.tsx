import { getLineTotal } from '../../services/cartService';
import { formatAddressSummary } from '../../services/checkoutService';
import type { VerifiedOrderRecord } from '../../services/orderService';
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from '../../services/phase6Validation';
import { formatPrice } from '../../utils/catalog';

interface OrderDetailsProps {
  order: VerifiedOrderRecord;
}

export function OrderDetails({ order }: OrderDetailsProps) {
  const formattedDate = new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(order.orderDateIso));

  const paymentLabel =
    PAYMENT_STATUS_LABELS[order.paymentStatus] ??
    (order.paymentStatus === 'verified' ? 'Payment Verified' : 'Confirmed (Cash on Delivery)');

  const orderStatusLabel = order.orderStatus ? ORDER_STATUS_LABELS[order.orderStatus] : null;
  const paymentHighlightClass =
    order.paymentStatus === 'verified' || order.paymentStatus === 'cod-confirmed'
      ? 'text-[#2E6B47]'
      : 'text-[#8C6D3F]';

  return (
    <div className="bg-[#FBF8F4] border border-[#E6DCD1] p-6 sm:p-8 space-y-7 text-left">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-[#E6DCD1] pb-6">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#78695D]">
            Order Number
          </p>
          <p className="mt-1 font-medium text-sm text-[#292019]">
            {order.orderNumber ?? order.orderId}
          </p>
          {orderStatusLabel && (
            <p className="mt-0.5 text-xs text-[#78695D]">Status: {orderStatusLabel}</p>
          )}
        </div>
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#78695D]">
            Order Date
          </p>
          <p className="mt-1 font-medium text-sm text-[#292019]">{formattedDate}</p>
        </div>
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#78695D]">
            Payment Status
          </p>
          <p className={`mt-1 font-medium text-sm ${paymentHighlightClass}`}>{paymentLabel}</p>
          <p className="mt-0.5 text-xs text-[#78695D]">{order.paymentMethodLabel}</p>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-xs font-medium uppercase tracking-[0.14em] text-[#78695D]">
          Ordered Pieces
        </h3>
        <ul className="divide-y divide-[#E6DCD1] border-y border-[#E6DCD1]">
          {order.items.map((item) => (
            <li key={item.lineId} className="py-4 flex items-center gap-4">
              <img
                src={item.productImage}
                alt={item.productName}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-14 h-18 object-contain bg-[#F5EEE6] border border-[#E6DCD1] p-1 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="font-serif text-base text-[#292019]">{item.productName}</p>
                {item.selectedVariants.length > 0 && (
                  <p className="text-xs text-[#78695D]">
                    {item.selectedVariants.map((v) => `${v.groupName}: ${v.optionLabel}`).join(' · ')}
                  </p>
                )}
                <p className="text-xs text-[#78695D]">Qty {item.quantity}</p>
              </div>
              <p className="text-sm font-medium tabular-nums text-[#292019]">
                {formatPrice(getLineTotal(item), item.currency)}
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="bg-[#F5EEE6]/55 border border-[#E6DCD1] p-4 space-y-1.5">
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#C49A55]">
            Delivery Address
          </p>
          <p className="text-sm font-medium text-[#292019]">{order.deliveryAddress.fullName}</p>
          <p className="text-xs leading-relaxed text-[#78695D]">
            {formatAddressSummary(order.deliveryAddress)}
          </p>
          <p className="text-xs text-[#78695D] pt-1">{order.deliveryNote}</p>
        </div>

        <dl className="space-y-2 text-sm self-end">
          <div className="flex justify-between">
            <dt className="text-[#78695D]">Subtotal</dt>
            <dd className="tabular-nums text-[#292019]">
              {formatPrice(order.subtotal, order.currency)}
            </dd>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between">
              <dt className="text-[#78695D]">Discount</dt>
              <dd className="tabular-nums text-[#2E6B47]">
                −{formatPrice(order.discountAmount, order.currency)}
              </dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-[#78695D]">{order.shippingMethodName}</dt>
            <dd className="tabular-nums text-[#292019]">
              {order.shippingAmount === 0
                ? 'Complimentary'
                : formatPrice(order.shippingAmount, order.currency)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-[#E6DCD1] pt-3">
            <dt className="text-xs font-medium uppercase tracking-[0.14em] text-[#292019]">
              Final Order Amount
            </dt>
            <dd className="font-serif text-xl tabular-nums text-[#292019]">
              {formatPrice(order.totalAmount, order.currency)}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
