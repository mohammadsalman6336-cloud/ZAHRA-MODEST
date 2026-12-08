import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  Truck,
  Plus,
  Zap,
  Smartphone,
  Wallet,
  CreditCard,
  Landmark,
  Banknote,
  Lock,
  ShieldCheck,
  CheckCircle2,
  ArrowLeft,
  QrCode,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  FREE_SHIPPING_THRESHOLD_INR,
  GST_RATE,
  PROMO_CODES,
  STANDARD_SHIPPING_INR,
  STITCH_IMAGES,
  formatPrice,
} from '../data/catalog';
import { AppRoute, PaymentMethod } from '../types';
import { SafeImage } from '../components/SafeImage';

interface CheckoutPageProps {
  onNavigate: (route: AppRoute) => void;
  onOrderConfirmed: () => void;
}

const DEFAULT_FALLBACK_ADDRESSES = [
  {
    id: 'demo-home',
    label: 'Home',
    fullName: 'Amina Khan',
    line1: 'Flat 402, Imperial Heights, Pali Hill, Bandra West',
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400050',
    country: 'India',
    phone: '+91 98765 43210',
    isDefault: true,
  },
  {
    id: 'demo-work',
    label: 'Work',
    fullName: 'Amina Khan',
    line1: 'Tower B, BKC Financial Centre, Bandra Kurla Complex',
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400051',
    country: 'India',
    phone: '+91 98765 43210',
    isDefault: false,
  },
];

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  onNavigate,
  onOrderConfirmed,
}) => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    currency,
    user,
    profile,
    addresses,
    addAddress,
    placeOrder,
    signInWithGoogle,
    showToast,
  } = useStore();

  const availableAddresses = useMemo(
    () => (addresses.length > 0 ? addresses : DEFAULT_FALLBACK_ADDRESSES),
    [addresses]
  );

  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    () => availableAddresses.find((a) => a.isDefault)?.id || availableAddresses[0].id
  );
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrName, setAddrName] = useState(profile?.fullName || user?.displayName || '');
  const [addrLine1, setAddrLine1] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPostal, setAddrPostal] = useState('');
  const [addrCountry, setAddrCountry] = useState('India');
  const [addrPhone, setAddrPhone] = useState(profile?.phone || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || profile?.email || '');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [upiApp, setUpiApp] = useState<'Google Pay' | 'PhonePe' | 'Paytm'>('Google Pay');
  const [upiId, setUpiId] = useState('');
  const [upiVerified, setUpiVerified] = useState(false);
  const [showQr, setShowQr] = useState(true);

  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState(profile?.fullName || user?.displayName || '');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');
  const [placing, setPlacing] = useState(false);

  const discount = useMemo(() => {
    if (!appliedPromo || !PROMO_CODES[appliedPromo]) return 0;
    return Math.round((cartSubtotal * PROMO_CODES[appliedPromo].percent) / 100);
  }, [appliedPromo, cartSubtotal]);

  const discountedSubtotal = Math.max(0, cartSubtotal - discount);
  const shippingFee =
    discountedSubtotal >= FREE_SHIPPING_THRESHOLD_INR || cart.length === 0
      ? 0
      : STANDARD_SHIPPING_INR;
  const gst = Math.round(discountedSubtotal * GST_RATE);
  const totalAmount = discountedSubtotal + shippingFee + gst;

  const selectedAddress =
    availableAddresses.find((a) => a.id === selectedAddressId) || availableAddresses[0];

  const handleSaveNewAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrName.trim() || !addrLine1.trim() || !addrCity.trim() || !addrPhone.trim()) {
      showToast('Please complete all required address fields.', 'error');
      return;
    }
    const created = await addAddress({
      label: addrLabel.trim() || 'Home',
      fullName: addrName.trim(),
      line1: addrLine1.trim(),
      city: addrCity.trim(),
      state: addrState.trim(),
      postalCode: addrPostal.trim(),
      country: addrCountry.trim() || 'India',
      phone: addrPhone.trim(),
      isDefault: addresses.length === 0,
    });
    setSelectedAddressId(created.id);
    setShowAddAddress(false);
    setAddrLine1('');
    setAddrCity('');
    setAddrState('');
    setAddrPostal('');
  };

  const handleVerifyUpi = () => {
    if (!upiId.includes('@') || upiId.trim().length < 5) {
      showToast('Enter a valid UPI ID (e.g. name@okhdfcbank).', 'error');
      setUpiVerified(false);
      return;
    }
    setUpiVerified(true);
    showToast(`Verified UPI ID: ${upiId.trim()}`, 'success');
  };

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (PROMO_CODES[code]) {
      setAppliedPromo(code);
      setPromoError('');
      showToast(`Applied ${code} — ${PROMO_CODES[code].label}`, 'success');
    } else {
      setPromoError('Invalid code. Try ZEHRA10 or MODEST15.');
    }
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;

    const emailToUse = user?.email || profile?.email || guestEmail.trim() || 'guest@zehramodest.com';
    if (!emailToUse.includes('@')) {
      showToast('Please provide a valid email address for order confirmation.', 'error');
      return;
    }

    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\s+/g, '');
      if (digits.length < 12 || !cardExpiry.trim() || cardCvv.length < 3) {
        showToast('Please enter valid card details or choose UPI / COD.', 'error');
        return;
      }
    }

    let paymentDetail = '';
    if (paymentMethod === 'upi') {
      paymentDetail = upiVerified && upiId ? `UPI (${upiId.trim()})` : `UPI (${upiApp})`;
    } else if (paymentMethod === 'card') {
      const last4 = cardNumber.replace(/\D/g, '').slice(-4) || '4444';
      paymentDetail = `Card ending •••• ${last4}`;
    } else if (paymentMethod === 'netbanking') {
      paymentDetail = `Net Banking (${selectedBank})`;
    } else {
      paymentDetail = 'Cash on Delivery';
    }

    const formattedAddress = [
      selectedAddress.line1,
      `${selectedAddress.city}${selectedAddress.state ? `, ${selectedAddress.state}` : ''}${
        selectedAddress.postalCode ? ` - ${selectedAddress.postalCode}` : ''
      }`,
      selectedAddress.country,
    ]
      .filter(Boolean)
      .join(', ');

    setPlacing(true);
    try {
      await placeOrder({
        customerName: selectedAddress.fullName,
        customerEmail: emailToUse,
        shippingAddress: formattedAddress,
        shippingPhone: selectedAddress.phone,
        paymentMethod,
        paymentDetail,
        promoCode: appliedPromo,
        discount,
        subtotal: cartSubtotal,
        shippingFee,
        gst,
        total: totalAmount,
      });
      onOrderConfirmed();
    } finally {
      setPlacing(false);
    }
  };

  if (cart.length === 0) {
    return (
      <main className="max-w-3xl w-full mx-auto px-6 py-20 text-center space-y-4 flex-1">
        <div className="w-16 h-16 rounded-full bg-surface-container mx-auto flex items-center justify-center text-outline">
          <ShoppingBag size={26} strokeWidth={1.5} />
        </div>
        <h1 className="font-serif text-3xl font-medium text-primary">Your Bag is Empty</h1>
        <p className="text-sm text-on-surface-variant max-w-md mx-auto">
          Add hijabs, niqabs, or modest silhouettes to your bag before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('shop')}
          className="mt-2 bg-primary text-on-primary px-6 py-3 rounded text-sm font-medium hover:opacity-90"
        >
          Browse Collection
        </button>
      </main>
    );
  }

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 sm:py-12 pb-32 lg:pb-14">
      {/* Header & Breadcrumb */}
      <div className="mb-8">
        <div className="flex items-center justify-between gap-4 mb-3">
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="inline-flex items-center gap-1.5 text-xs text-on-surface-variant hover:text-primary transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Continue Shopping</span>
          </button>
          <div className="hidden sm:flex items-center gap-2 text-xs text-on-surface-variant">
            <span>Cart</span>
            <ChevronRight size={12} />
            <span className="text-primary font-semibold">Checkout</span>
            <ChevronRight size={12} />
            <span>Confirmation</span>
          </div>
        </div>

        {/* Mobile 3-step progress bar (matches Mobile Checkout Stitch screen) */}
        <div className="sm:hidden flex items-center justify-between text-xs text-on-surface-variant bg-surface-container-low px-4 py-3 rounded-lg border border-outline/12 mb-5">
          <div className="flex items-center gap-1.5 text-primary font-semibold">
            <span className="w-5 h-5 rounded-full bg-primary text-on-primary flex items-center justify-center text-[10px]">
              1
            </span>
            <span>Address</span>
          </div>
          <div className="flex-1 h-px bg-outline/30 mx-2" />
          <div className="flex items-center gap-1.5 text-primary font-semibold">
            <span className="w-5 h-5 rounded-full bg-primary text-on-primary flex items-center justify-center text-[10px]">
              2
            </span>
            <span>Payment</span>
          </div>
          <div className="flex-1 h-px bg-outline/30 mx-2" />
          <div className="flex items-center gap-1.5 opacity-55">
            <span className="w-5 h-5 rounded-full bg-surface-variant text-on-surface-variant flex items-center justify-center text-[10px]">
              3
            </span>
            <span>Confirm</span>
          </div>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-primary tracking-tight">
          Secure Checkout
        </h1>
        <p className="text-sm text-on-surface-variant mt-1">
          Complete your purchase with encrypted luxury assurance.
        </p>
      </div>

      {/* Sign-in sync notice for guests */}
      {!user && (
        <div className="mb-6 bg-surface-container-low border border-outline/20 rounded-lg px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-on-surface-variant">
            Sign in with Google to save your order and addresses directly to your ZEHRA MODEST
            account, or continue below as a guest.
          </div>
          <button
            type="button"
            onClick={signInWithGoogle}
            className="text-xs font-semibold text-primary border border-primary px-3.5 py-1.5 rounded hover:bg-primary hover:text-on-primary transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            Sign in with Google
          </button>
        </div>
      )}

      {/* Main 12-Col Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left: Delivery Address & Payment Method (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Section 1: Delivery Address */}
          <section className="bg-surface-container-low p-6 rounded-lg border border-outline/20">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-serif text-xl font-medium text-primary flex items-center gap-2">
                <Truck size={19} strokeWidth={1.6} />
                <span>1. Delivery Address</span>
              </h2>
              <button
                type="button"
                onClick={() => setShowAddAddress((v) => !v)}
                className="text-xs font-medium text-secondary hover:text-primary flex items-center gap-1"
              >
                <Plus size={14} />
                <span>{showAddAddress ? 'Cancel' : 'Add New Address'}</span>
              </button>
            </div>

            {!user && (
              <div className="mb-4">
                <label className="block text-xs font-medium text-on-surface-variant mb-1">
                  Confirmation Email
                </label>
                <input
                  type="email"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="amina.khan@example.com"
                  className="w-full sm:max-w-sm bg-surface border border-outline/35 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {availableAddresses.map((addr) => {
                const selected = selectedAddress.id === addr.id;
                return (
                  <label
                    key={addr.id}
                    className={`p-4 rounded cursor-pointer relative block transition-all ${
                      selected
                        ? 'border-2 border-primary bg-surface'
                        : 'border border-outline/30 bg-surface/60 hover:bg-surface'
                    }`}
                  >
                    <input
                      type="radio"
                      name="checkout-address"
                      checked={selected}
                      onChange={() => setSelectedAddressId(addr.id)}
                      className="absolute top-4 right-4 text-primary accent-black"
                    />
                    <span className="block font-semibold text-sm text-primary pr-6">
                      {addr.fullName} {addr.label ? `(${addr.label})` : ''}
                    </span>
                    <span className="block text-xs text-on-surface-variant mt-1 leading-relaxed">
                      {addr.line1}
                    </span>
                    <span className="block text-xs text-on-surface-variant">
                      {addr.city}
                      {addr.state ? `, ${addr.state}` : ''}
                      {addr.postalCode ? ` - ${addr.postalCode}` : ''}
                    </span>
                    <span className="block text-xs text-on-surface-variant mt-2 font-medium tabular-nums">
                      Phone: {addr.phone}
                    </span>
                  </label>
                );
              })}
            </div>

            {showAddAddress && (
              <form
                onSubmit={handleSaveNewAddress}
                className="mt-5 pt-5 border-t border-outline/15 grid grid-cols-1 sm:grid-cols-2 gap-3.5"
              >
                <input
                  required
                  value={addrLabel}
                  onChange={(e) => setAddrLabel(e.target.value)}
                  placeholder="Label (e.g. Home, Office)"
                  className="bg-surface border border-outline/35 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                />
                <input
                  required
                  value={addrName}
                  onChange={(e) => setAddrName(e.target.value)}
                  placeholder="Recipient Full Name"
                  className="bg-surface border border-outline/35 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                />
                <input
                  required
                  value={addrLine1}
                  onChange={(e) => setAddrLine1(e.target.value)}
                  placeholder="Street, Apartment / Villa"
                  className="sm:col-span-2 bg-surface border border-outline/35 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                />
                <input
                  required
                  value={addrCity}
                  onChange={(e) => setAddrCity(e.target.value)}
                  placeholder="City"
                  className="bg-surface border border-outline/35 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                />
                <input
                  value={addrState}
                  onChange={(e) => setAddrState(e.target.value)}
                  placeholder="State / Emirate"
                  className="bg-surface border border-outline/35 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                />
                <input
                  value={addrPostal}
                  onChange={(e) => setAddrPostal(e.target.value)}
                  placeholder="Postal Code"
                  className="bg-surface border border-outline/35 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                />
                <input
                  required
                  value={addrCountry}
                  onChange={(e) => setAddrCountry(e.target.value)}
                  placeholder="Country"
                  className="bg-surface border border-outline/35 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                />
                <input
                  required
                  value={addrPhone}
                  onChange={(e) => setAddrPhone(e.target.value)}
                  placeholder="Phone Number (+91 ...)"
                  className="sm:col-span-2 bg-surface border border-outline/35 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                />
                <div className="sm:col-span-2 flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddAddress(false)}
                    className="px-4 py-2 text-xs border border-outline/35 rounded text-on-surface hover:bg-surface"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs bg-primary text-on-primary rounded font-medium hover:opacity-90"
                  >
                    Save &amp; Select Address
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* Section 2: Payment Methods */}
          <section className="bg-surface-container-low p-6 rounded-lg border border-outline/20">
            <h2 className="font-serif text-xl font-medium text-primary flex items-center gap-2 mb-4">
              <Wallet size={19} strokeWidth={1.6} />
              <span>2. Payment Method</span>
            </h2>

            <div className="space-y-3.5">
              {/* UPI */}
              <div
                className={`rounded bg-surface overflow-hidden border transition-colors ${
                  paymentMethod === 'upi' ? 'border-primary border-2' : 'border-outline/25'
                }`}
              >
                <label className="flex items-center justify-between p-4 cursor-pointer hover:bg-surface-container-low/60">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment-method"
                      checked={paymentMethod === 'upi'}
                      onChange={() => setPaymentMethod('upi')}
                      className="accent-black"
                    />
                    <div>
                      <span className="font-semibold text-sm text-primary block">
                        UPI (Google Pay, PhonePe, Paytm, QR)
                      </span>
                      <span className="text-xs text-on-surface-variant">
                        Instant payment using UPI apps or QR code
                      </span>
                    </div>
                  </div>
                  <span className="text-xs text-secondary font-medium hidden sm:inline">
                    Fastest
                  </span>
                </label>

                {paymentMethod === 'upi' && (
                  <div className="p-4 border-t border-outline/12 bg-surface-container-lowest space-y-4">
                    <div className="grid grid-cols-3 gap-2.5">
                      {(
                        [
                          { name: 'Google Pay', icon: <Zap size={17} /> },
                          { name: 'PhonePe', icon: <Smartphone size={17} /> },
                          { name: 'Paytm', icon: <Wallet size={17} /> },
                        ] as const
                      ).map((app) => (
                        <button
                          key={app.name}
                          type="button"
                          onClick={() => setUpiApp(app.name)}
                          className={`rounded p-3 text-center border transition-all flex flex-col items-center gap-1.5 ${
                            upiApp === app.name
                              ? 'border-primary bg-surface-container-low text-primary font-semibold'
                              : 'border-outline/30 text-on-surface-variant hover:border-primary'
                          }`}
                        >
                          {app.icon}
                          <span className="text-xs">{app.name}</span>
                        </button>
                      ))}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-on-surface-variant mb-1">
                        Or enter UPI ID / VPA
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => {
                            setUpiId(e.target.value);
                            setUpiVerified(false);
                          }}
                          placeholder="username@okhdfcbank"
                          className="flex-1 rounded border border-outline/35 bg-surface px-3 py-2 text-sm focus:outline-none focus:border-primary"
                        />
                        <button
                          type="button"
                          onClick={handleVerifyUpi}
                          className="bg-primary text-on-primary px-4 py-2 rounded text-xs font-medium hover:opacity-90 whitespace-nowrap"
                        >
                          {upiVerified ? 'Verified' : 'Verify'}
                        </button>
                      </div>
                      {upiVerified && (
                        <p className="text-xs text-secondary mt-1 flex items-center gap-1">
                          <CheckCircle2 size={13} />
                          <span>VPA verified for instant debit</span>
                        </p>
                      )}
                    </div>

                    <div className="pt-2 border-t border-outline/10 text-center">
                      <button
                        type="button"
                        onClick={() => setShowQr((s) => !s)}
                        className="text-xs text-secondary hover:underline inline-flex items-center gap-1 mb-2"
                      >
                        <QrCode size={14} />
                        <span>{showQr ? 'Hide UPI QR Code' : 'Show UPI QR Code'}</span>
                      </button>
                      {showQr && (
                        <div className="flex flex-col items-center">
                          <div className="p-2 bg-white border border-outline/20 rounded inline-block">
                            <SafeImage
                              src={STITCH_IMAGES.upiQr}
                              alt="ZEHRA MODEST UPI QR Code"
                              className="w-28 h-28 object-contain"
                            />
                          </div>
                          <span className="text-[11px] text-on-surface-variant mt-1.5 tabular-nums">
                            Scan with any UPI app to pay {formatPrice(totalAmount, currency)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Credit / Debit Card */}
              <div
                className={`rounded bg-surface overflow-hidden border transition-colors ${
                  paymentMethod === 'card' ? 'border-primary border-2' : 'border-outline/25'
                }`}
              >
                <label className="flex items-center justify-between p-4 cursor-pointer hover:bg-surface-container-low/60">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment-method"
                      checked={paymentMethod === 'card'}
                      onChange={() => setPaymentMethod('card')}
                      className="accent-black"
                    />
                    <div>
                      <span className="font-semibold text-sm text-primary block">
                        Credit / Debit Card
                      </span>
                      <span className="text-xs text-on-surface-variant">
                        Visa, MasterCard, RuPay, Maestro
                      </span>
                    </div>
                  </div>
                  <CreditCard size={18} className="text-on-surface-variant" />
                </label>
                {paymentMethod === 'card' && (
                  <div className="p-4 border-t border-outline/12 bg-surface-container-lowest space-y-3">
                    <div>
                      <label className="block text-xs text-on-surface-variant mb-1">
                        Card Number
                      </label>
                      <input
                        type="text"
                        maxLength={19}
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="4111 2222 3333 4444"
                        className="w-full rounded border border-outline/35 bg-surface px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-primary"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-on-surface-variant mb-1">
                          Expiry (MM/YY)
                        </label>
                        <input
                          type="text"
                          maxLength={5}
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="08/29"
                          className="w-full rounded border border-outline/35 bg-surface px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-primary"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-on-surface-variant mb-1">CVV</label>
                        <input
                          type="password"
                          maxLength={4}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          placeholder="123"
                          className="w-full rounded border border-outline/35 bg-surface px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-primary"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs text-on-surface-variant mb-1">
                        Name on Card
                      </label>
                      <input
                        type="text"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        placeholder="Amina Khan"
                        className="w-full rounded border border-outline/35 bg-surface px-3 py-2 text-sm focus:outline-none focus:border-primary"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Net Banking */}
              <div
                className={`rounded bg-surface overflow-hidden border transition-colors ${
                  paymentMethod === 'netbanking' ? 'border-primary border-2' : 'border-outline/25'
                }`}
              >
                <label className="flex items-center justify-between p-4 cursor-pointer hover:bg-surface-container-low/60">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment-method"
                      checked={paymentMethod === 'netbanking'}
                      onChange={() => setPaymentMethod('netbanking')}
                      className="accent-black"
                    />
                    <div>
                      <span className="font-semibold text-sm text-primary block">Net Banking</span>
                      <span className="text-xs text-on-surface-variant">
                        All major Indian banks supported
                      </span>
                    </div>
                  </div>
                  <Landmark size={18} className="text-on-surface-variant" />
                </label>
                {paymentMethod === 'netbanking' && (
                  <div className="p-4 border-t border-outline/12 bg-surface-container-lowest">
                    <select
                      value={selectedBank}
                      onChange={(e) => setSelectedBank(e.target.value)}
                      className="w-full rounded border border-outline/35 bg-surface px-3 py-2 text-sm focus:outline-none focus:border-primary"
                    >
                      <option>HDFC Bank</option>
                      <option>ICICI Bank</option>
                      <option>State Bank of India</option>
                      <option>Axis Bank</option>
                      <option>Kotak Mahindra Bank</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Cash on Delivery */}
              <div
                className={`rounded bg-surface overflow-hidden border transition-colors ${
                  paymentMethod === 'cod' ? 'border-primary border-2' : 'border-outline/25'
                }`}
              >
                <label className="flex items-center justify-between p-4 cursor-pointer hover:bg-surface-container-low/60">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment-method"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="accent-black"
                    />
                    <div>
                      <span className="font-semibold text-sm text-primary block">
                        Cash on Delivery (COD)
                      </span>
                      <span className="text-xs text-on-surface-variant">
                        Pay securely with cash upon delivery
                      </span>
                    </div>
                  </div>
                  <Banknote size={18} className="text-on-surface-variant" />
                </label>
              </div>
            </div>
          </section>
        </div>

        {/* Right: Sticky Order Summary (5 cols) */}
        <div className="lg:col-span-5">
          <div className="bg-surface-container-low p-6 rounded-lg border border-outline/20 lg:sticky lg:top-24 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-medium text-primary">Order Summary</h2>
              <span className="text-xs text-on-surface-variant tabular-nums">
                {cartCount} {cartCount === 1 ? 'Item' : 'Items'}
              </span>
            </div>

            <div className="space-y-3.5 max-h-72 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.color}-${item.size}`}
                  className="flex gap-3.5 items-center pb-3.5 border-b border-outline/12"
                >
                  <div className="w-16 h-20 bg-surface-container rounded overflow-hidden shrink-0">
                    <SafeImage
                      src={item.imageUrl}
                      fallbackSrc={item.fallbackImage}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-sans font-semibold text-sm text-primary truncate">
                      {item.title}
                    </h3>
                    <p className="text-xs text-on-surface-variant">
                      Size: {item.size} · Color: {item.color}
                    </p>
                    <div className="flex justify-between items-center mt-1.5 text-xs tabular-nums">
                      <span className="text-on-surface-variant">Qty: {item.quantity}</span>
                      <span className="font-semibold text-sm text-primary">
                        {formatPrice(item.price * item.quantity, currency)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Promo Code */}
            <div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => {
                    setPromoInput(e.target.value);
                    setPromoError('');
                  }}
                  placeholder="Promo Code (e.g. ZEHRA10)"
                  className="flex-1 rounded border border-outline/35 bg-surface px-3 py-2 text-xs uppercase focus:outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="border border-primary text-primary px-4 py-2 rounded text-xs font-medium hover:bg-primary hover:text-on-primary transition-colors whitespace-nowrap"
                >
                  Apply
                </button>
              </div>
              {promoError && <p className="text-xs text-error mt-1">{promoError}</p>}
              {appliedPromo && (
                <div className="flex items-center justify-between text-xs text-secondary mt-1.5">
                  <span>
                    Applied <strong>{appliedPromo}</strong> ({PROMO_CODES[appliedPromo].percent}% off)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedPromo(null);
                      setPromoInput('');
                    }}
                    className="underline text-outline hover:text-primary"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            {/* Cost Breakdown */}
            <div className="space-y-2 text-sm pt-4 border-t border-outline/20 tabular-nums">
              <div className="flex justify-between text-on-surface-variant">
                <span>Subtotal</span>
                <span>{formatPrice(cartSubtotal, currency)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-secondary">
                  <span>Promo Discount</span>
                  <span>-{formatPrice(discount, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-on-surface-variant">
                <span>Shipping</span>
                <span className={shippingFee === 0 ? 'text-secondary font-medium' : ''}>
                  {shippingFee === 0 ? 'FREE' : formatPrice(shippingFee, currency)}
                </span>
              </div>
              <div className="flex justify-between text-on-surface-variant">
                <span>Estimated GST (5%)</span>
                <span>{formatPrice(gst, currency)}</span>
              </div>
              <div className="flex justify-between text-primary font-bold text-base pt-2.5 border-t border-outline/20">
                <span>Total Amount</span>
                <span>{formatPrice(totalAmount, currency)}</span>
              </div>
            </div>

            {/* SSL Badge */}
            <div className="flex items-center gap-2.5 p-3 bg-surface rounded border border-outline/20 text-xs text-on-surface-variant">
              <Lock size={15} className="text-secondary shrink-0" />
              <span>256-Bit SSL Encrypted &amp; Secure Checkout with Buyer Protection Guarantee.</span>
            </div>

            {/* Desktop Place Order CTA */}
            <button
              type="button"
              disabled={placing}
              onClick={handlePlaceOrder}
              className="hidden lg:flex w-full bg-primary text-on-primary py-4 rounded font-semibold text-sm tracking-wider hover:opacity-90 disabled:opacity-50 transition-opacity items-center justify-center gap-2 tabular-nums"
            >
              <ShieldCheck size={17} />
              <span>
                {placing
                  ? 'Confirming Order...'
                  : `Place Order · ${formatPrice(totalAmount, currency)}`}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Pay Bar (matches Mobile Checkout Stitch screen) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-surface/95 backdrop-blur-md px-5 py-3 border-t border-outline/15 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        <div className="flex items-center justify-between gap-4 max-w-xl mx-auto">
          <div className="tabular-nums">
            <span className="text-[11px] text-on-surface-variant block leading-none">
              Total Payable
            </span>
            <span className="font-bold text-base text-primary">
              {formatPrice(totalAmount, currency)}
            </span>
          </div>
          <button
            type="button"
            disabled={placing}
            onClick={handlePlaceOrder}
            className="flex-1 max-w-[240px] bg-primary text-on-primary py-3 px-4 rounded font-semibold text-xs tracking-wide hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Lock size={14} />
            <span>{placing ? 'Confirming...' : 'Place Secure Order'}</span>
          </button>
        </div>
      </div>
    </main>
  );
};
