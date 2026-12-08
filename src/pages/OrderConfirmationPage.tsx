import React from 'react';
import { CheckCircle2, Package, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../data/catalog';
import { AccountTab, AppRoute } from '../types';

interface OrderConfirmationPageProps {
  onNavigate: (route: AppRoute, options?: { accountTab?: AccountTab }) => void;
}

export const OrderConfirmationPage: React.FC<OrderConfirmationPageProps> = ({ onNavigate }) => {
  const { lastPlacedOrder, currency } = useStore();

  if (!lastPlacedOrder) {
    return (
      <main className="max-w-2xl mx-auto px-6 py-20 text-center space-y-4 flex-1">
        <h1 className="font-serif text-3xl font-medium text-primary">Order Confirmed</h1>
        <p className="text-sm text-on-surface-variant">
          Your order history and live shipment tracking are available inside your account.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="bg-primary text-on-primary px-6 py-3 rounded text-sm font-medium"
        >
          Return Home
        </button>
      </main>
    );
  }

  return (
    <main className="max-w-3xl w-full mx-auto px-6 py-14 flex-1">
      <div className="bg-surface-container-low border border-outline/20 rounded-lg p-8 sm:p-10 space-y-6">
        <div className="text-center space-y-2 pb-6 border-b border-outline/15">
          <CheckCircle2 size={42} strokeWidth={1.5} className="text-secondary mx-auto" />
          <p className="text-xs font-medium tracking-widest text-secondary">
            Order {lastPlacedOrder.orderNumber} Confirmed
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-primary">
            Thank You, {lastPlacedOrder.customerName.split(' ')[0]}
          </h1>
          <p className="text-sm text-on-surface-variant max-w-md mx-auto">
            Preparing shipment. We&apos;ve registered your order with {lastPlacedOrder.courier} and
            will dispatch from our boutique atelier shortly.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pb-6 border-b border-outline/15">
          <div>
            <span className="text-outline block mb-0.5">Waybill Reference</span>
            <span className="font-semibold text-primary font-mono">{lastPlacedOrder.waybill}</span>
          </div>
          <div>
            <span className="text-outline block mb-0.5">Estimated Delivery</span>
            <span className="font-semibold text-primary">{lastPlacedOrder.estimatedDelivery}</span>
          </div>
          <div>
            <span className="text-outline block mb-0.5">Payment Method</span>
            <span className="font-semibold text-primary">
              {lastPlacedOrder.paymentDetail || lastPlacedOrder.paymentMethod.toUpperCase()}
            </span>
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <h2 className="font-serif text-lg font-medium text-primary">Receipt Summary</h2>
          {lastPlacedOrder.items.map((item, idx) => (
            <div
              key={`${item.productId}-${idx}`}
              className="flex justify-between items-center text-xs sm:text-sm py-1.5 border-b border-outline/10 tabular-nums"
            >
              <span className="text-on-surface">
                {item.title}{' '}
                <span className="text-on-surface-variant">
                  ({item.color}, {item.size}) × {item.quantity}
                </span>
              </span>
              <span className="font-medium text-primary">
                {formatPrice(item.price * item.quantity, currency)}
              </span>
            </div>
          ))}
          <div className="flex justify-between font-bold text-base text-primary pt-2 tabular-nums">
            <span>Total Paid</span>
            <span>{formatPrice(lastPlacedOrder.total, currency)}</span>
          </div>
          <p className="text-xs text-on-surface-variant pt-1">
            Delivering to: {lastPlacedOrder.shippingAddress}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-4">
          <button
            type="button"
            onClick={() => onNavigate('account', { accountTab: 'tracking' })}
            className="flex-1 bg-primary text-on-primary py-3 px-5 rounded text-sm font-medium hover:opacity-90 inline-flex items-center justify-center gap-2"
          >
            <Package size={16} />
            <span>Track Shipment</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="flex-1 border border-primary text-primary py-3 px-5 rounded text-sm font-medium hover:bg-primary/5 inline-flex items-center justify-center gap-2"
          >
            <span>Continue Shopping</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </main>
  );
};
