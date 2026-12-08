import React from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { FREE_SHIPPING_THRESHOLD_INR, formatPrice } from '../data/catalog';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  onCheckout: () => void;
  onShop: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onCheckout, onShop }) => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateCartQty,
    removeFromCart,
    currency,
  } = useStore();

  if (!isCartOpen) return null;

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD_INR - cartSubtotal);
  const progressPct = Math.min(100, Math.round((cartSubtotal / FREE_SHIPPING_THRESHOLD_INR) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-primary/40 backdrop-blur-[2px] transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Slide-over drawer */}
      <aside
        aria-label="Shopping Bag"
        className="relative z-10 w-full max-w-md bg-surface h-full flex flex-col border-l border-outline/20 shadow-2xl"
      >
        <div className="px-6 py-5 border-b border-outline/15 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-semibold text-primary">Your Bag</h2>
            <p className="text-xs text-on-surface-variant tabular-nums">
              {cartCount} {cartCount === 1 ? 'item' : 'items'} selected
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close bag"
            className="p-2 text-on-surface-variant hover:text-primary rounded transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Free shipping progress */}
        {cart.length > 0 && (
          <div className="px-6 py-3 bg-surface-container-low border-b border-outline/10">
            <div className="flex items-center gap-2 text-xs text-on-surface-variant mb-1.5">
              <Truck size={14} className="text-secondary shrink-0" />
              {remainingForFreeShipping === 0 ? (
                <span className="text-secondary font-medium">
                  Complimentary shipping unlocked
                </span>
              ) : (
                <span>
                  Add <strong className="text-primary tabular-nums">{formatPrice(remainingForFreeShipping, currency)}</strong> more for free shipping
                </span>
              )}
            </div>
            <div className="h-1 bg-surface-container-highest rounded-full overflow-hidden">
              <div
                className="h-full bg-secondary transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
              <div className="w-14 h-14 rounded-full bg-surface-container flex items-center justify-center text-outline">
                <ShoppingBag size={24} strokeWidth={1.5} />
              </div>
              <div className="space-y-1">
                <p className="font-serif text-lg text-primary">Your bag is empty</p>
                <p className="text-xs text-on-surface-variant max-w-xs">
                  Explore our curated hijabs, niqabs, silk abayas, and modest accessories.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  onShop();
                }}
                className="bg-primary text-on-primary px-6 py-2.5 rounded text-xs font-medium tracking-wide hover:opacity-90 transition-opacity"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.productId}-${item.color}-${item.size}`}
                className="flex gap-4 pb-4 border-b border-outline/12"
              >
                <div className="w-20 h-24 rounded overflow-hidden bg-surface-container shrink-0">
                  <SafeImage
                    src={item.imageUrl}
                    fallbackSrc={item.fallbackImage}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif text-sm font-medium text-primary leading-snug truncate">
                        {item.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.color, item.size)}
                        aria-label={`Remove ${item.title}`}
                        className="text-outline hover:text-error p-0.5 transition-colors shrink-0"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      {item.color} · {item.size}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="inline-flex items-center border border-outline/30 rounded bg-surface-container-low">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.productId, item.color, item.size, -1)}
                        aria-label="Decrease quantity"
                        className="p-1.5 text-on-surface hover:text-primary"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="px-2.5 text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.productId, item.color, item.size, 1)}
                        aria-label="Increase quantity"
                        className="p-1.5 text-on-surface hover:text-primary"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-primary tabular-nums">
                      {formatPrice(item.price * item.quantity, currency)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="px-6 py-5 border-t border-outline/15 bg-surface-container-low space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-on-surface-variant">
                <span>Subtotal</span>
                <span className="font-semibold text-primary tabular-nums">
                  {formatPrice(cartSubtotal, currency)}
                </span>
              </div>
              <p className="text-[11px] text-outline">
                Shipping, promo codes, and GST (5%) calculated at checkout.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsCartOpen(false);
                onCheckout();
              }}
              className="w-full bg-primary text-on-primary py-3.5 px-6 rounded text-sm font-medium tracking-wide hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight size={16} />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
