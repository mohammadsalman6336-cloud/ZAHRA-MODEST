import React, { useEffect, useState } from 'react';
import {
  User as UserIcon,
  Package,
  Truck,
  Heart,
  Home,
  Settings,
  LogOut,
  Check,
  ShoppingBag,
  Plus,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CURRENCY_CONFIG, formatPrice } from '../data/catalog';
import {
  AccountTab,
  AppRoute,
  CurrencyCode,
  ORDER_STATUS_STEPS,
  Order,
  Product,
} from '../types';
import { SafeImage } from '../components/SafeImage';

interface AccountPageProps {
  activeTab: AccountTab;
  onTabChange: (tab: AccountTab) => void;
  onNavigate: (route: AppRoute) => void;
  onSelectProduct: (product: Product) => void;
}

const STATUS_STYLE: Record<string, string> = {
  Pending: 'text-amber-800',
  Processing: 'text-secondary',
  Shipped: 'text-secondary font-semibold',
  'Out for Delivery': 'text-primary font-semibold',
  Delivered: 'text-emerald-800 font-semibold',
  Cancelled: 'text-error',
};

export const AccountPage: React.FC<AccountPageProps> = ({
  activeTab,
  onTabChange,
  onNavigate,
  onSelectProduct,
}) => {
  const {
    user,
    profile,
    signInWithGoogle,
    signOut,
    currency,
    products,
    wishlist,
    toggleWishlist,
    addToCart,
    addresses,
    addAddress,
    deleteAddress,
    setDefaultAddress,
    orders,
    cancelOwnOrder,
    updateProfileInfo,
    updateNotificationPrefs,
    showToast,
  } = useStore();

  const [fullName, setFullName] = useState(profile?.fullName || user?.displayName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [prefCurrency, setPrefCurrency] = useState<CurrencyCode>(
    profile?.preferredCurrency || currency
  );
  const [defaultAddressText, setDefaultAddressText] = useState(profile?.defaultAddress || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [notifyOrders, setNotifyOrders] = useState(profile?.notifyOrders ?? true);
  const [notifyPromos, setNotifyPromos] = useState(profile?.notifyPromos ?? true);

  const [trackedOrderId, setTrackedOrderId] = useState<string>(orders[0]?.id || '');
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [newLabel, setNewLabel] = useState('Home');
  const [newName, setNewName] = useState('');
  const [newLine1, setNewLine1] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('');
  const [newPostal, setNewPostal] = useState('');
  const [newCountry, setNewCountry] = useState('India');
  const [newPhone, setNewPhone] = useState('');

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName);
      setPhone(profile.phone || '');
      setPrefCurrency(profile.preferredCurrency || 'INR');
      setDefaultAddressText(profile.defaultAddress || '');
      setNotifyOrders(profile.notifyOrders);
      setNotifyPromos(profile.notifyPromos);
    } else if (user) {
      setFullName(user.displayName || '');
    }
  }, [profile, user]);

  useEffect(() => {
    if (orders.length > 0 && !orders.some((o) => o.id === trackedOrderId)) {
      setTrackedOrderId(orders[0].id);
    }
  }, [orders, trackedOrderId]);

  const savedProducts = products.filter((p) => wishlist.includes(p.id));
  const trackedOrder: Order | undefined =
    orders.find((o) => o.id === trackedOrderId) || orders[0];

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfileInfo({
        fullName,
        phone,
        preferredCurrency: prefCurrency,
        defaultAddress: defaultAddressText,
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCreateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newLine1.trim() || !newCity.trim() || !newPhone.trim()) return;
    await addAddress({
      label: newLabel.trim() || 'Home',
      fullName: newName.trim(),
      line1: newLine1.trim(),
      city: newCity.trim(),
      state: newState.trim(),
      postalCode: newPostal.trim(),
      country: newCountry.trim() || 'India',
      phone: newPhone.trim(),
      isDefault: addresses.length === 0,
    });
    setShowAddrForm(false);
    setNewLine1('');
    setNewCity('');
    setNewState('');
    setNewPostal('');
  };

  const initials = (profile?.fullName || user?.displayName || 'ZM')
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const tabs: { id: AccountTab; label: string; icon: React.ReactNode }[] = [
    { id: 'profile', label: 'Profile', icon: <UserIcon size={17} /> },
    { id: 'orders', label: 'My Orders', icon: <Package size={17} /> },
    { id: 'tracking', label: 'Order Tracking', icon: <Truck size={17} /> },
    { id: 'wishlist', label: `Wishlist (${savedProducts.length})`, icon: <Heart size={17} /> },
    { id: 'addresses', label: 'Saved Addresses', icon: <Home size={17} /> },
    { id: 'settings', label: 'Account Settings', icon: <Settings size={17} /> },
  ];

  const getStepIndex = (status: Order['status']): number => {
    const idx = ORDER_STATUS_STEPS.indexOf(status);
    return idx >= 0 ? idx : 0;
  };

  return (
    <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-on-surface mb-1.5">
          My Account
        </h1>
        <p className="text-sm text-on-surface-variant">
          Manage your profile details, track recent orders, and view your saved modest fashion
          favorites.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Sidebar */}
        <aside className="lg:col-span-1 bg-surface-container-low border border-outline/20 p-4 rounded-lg">
          <div className="flex items-center gap-3 pb-4 mb-4 border-b border-outline/12">
            <div className="w-11 h-11 rounded-full bg-surface-variant flex items-center justify-center font-serif text-base font-semibold text-on-surface shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <h2 className="font-sans text-sm font-semibold text-on-surface truncate">
                {user ? profile?.fullName || user.displayName || 'Customer' : 'Guest Visitor'}
              </h2>
              <p className="text-xs text-on-surface-variant truncate">
                {user ? user.email : 'Not signed in'}
              </p>
            </div>
          </div>

          <nav className="flex flex-col gap-1" aria-label="Account sections">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm transition-colors text-left ${
                  activeTab === tab.id
                    ? 'text-primary bg-surface-container-high font-semibold'
                    : 'text-on-surface-variant hover:bg-surface-container hover:text-primary'
                }`}
              >
                {tab.icon}
                <span className="truncate">{tab.label}</span>
              </button>
            ))}

            <div className="pt-3 mt-3 border-t border-outline/12">
              {user ? (
                <button
                  type="button"
                  onClick={signOut}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm text-error hover:bg-error-container/25 transition-colors"
                >
                  <LogOut size={17} />
                  <span>Logout</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="w-full bg-primary text-on-primary py-2.5 px-3 rounded text-xs font-medium hover:opacity-90 transition-opacity"
                >
                  Sign in with Google
                </button>
              )}
            </div>
          </nav>
        </aside>

        {/* Main Panel */}
        <div className="lg:col-span-3 space-y-6">
          {/* TAB: Profile */}
          {activeTab === 'profile' && (
            <div className="bg-surface-container-low border border-outline/20 p-6 sm:p-8 rounded-lg">
              {!user ? (
                <div className="py-10 text-center space-y-4">
                  <h2 className="font-serif text-2xl font-medium text-primary">
                    Sign in to Your Boutique Profile
                  </h2>
                  <p className="text-sm text-on-surface-variant max-w-md mx-auto">
                    Access your personal details, synced wishlist, saved delivery addresses, and
                    complete order history across devices.
                  </p>
                  <button
                    type="button"
                    onClick={signInWithGoogle}
                    className="bg-primary text-on-primary px-6 py-3 rounded text-sm font-medium hover:opacity-90"
                  >
                    Sign in with Google
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSaveProfile}>
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6 pb-4 border-b border-outline/12">
                    <div>
                      <h2 className="font-serif text-xl font-medium text-on-surface">
                        Personal Information
                      </h2>
                      <p className="text-xs text-on-surface-variant">
                        Update your personal details and preferred currency.
                      </p>
                    </div>
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="bg-primary text-on-primary px-5 py-2.5 rounded text-xs font-medium hover:bg-secondary disabled:opacity-50 transition-colors self-start sm:self-auto"
                    >
                      {savingProfile ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs text-on-surface-variant mb-1">Full Name</label>
                      <input
                        type="text"
                        required
                        maxLength={100}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full bg-surface border border-outline/35 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-on-surface-variant mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        disabled
                        value={user.email || ''}
                        className="w-full bg-surface-container border border-outline/25 rounded px-3 py-2 text-sm text-on-surface-variant cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-on-surface-variant mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        maxLength={32}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full bg-surface border border-outline/35 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-on-surface-variant mb-1">
                        Preferred Currency
                      </label>
                      <select
                        value={prefCurrency}
                        onChange={(e) => setPrefCurrency(e.target.value as CurrencyCode)}
                        className="w-full bg-surface border border-outline/35 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                      >
                        {(Object.keys(CURRENCY_CONFIG) as CurrencyCode[]).map((code) => (
                          <option key={code} value={code}>
                            {CURRENCY_CONFIG[code].label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs text-on-surface-variant mb-1">
                        Default Shipping Address
                      </label>
                      <textarea
                        rows={3}
                        maxLength={400}
                        value={defaultAddressText}
                        onChange={(e) => setDefaultAddressText(e.target.value)}
                        placeholder="Flat 402, Imperial Heights, Pali Hill, Bandra West, Mumbai"
                        className="w-full bg-surface border border-outline/35 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                      />
                    </div>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* TAB: My Orders */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="bg-surface-container-low border border-outline/20 p-10 rounded-lg text-center space-y-3">
                  <Package size={30} strokeWidth={1.5} className="text-outline mx-auto" />
                  <h2 className="font-serif text-xl text-primary">No Orders Yet</h2>
                  <p className="text-xs text-on-surface-variant max-w-sm mx-auto">
                    {user
                      ? 'Orders placed with your account will appear here with real-time fulfillment updates.'
                      : 'Sign in with Google to view previous orders, or place a new order from the shop.'}
                  </p>
                  <div className="flex justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('shop')}
                      className="bg-primary text-on-primary px-5 py-2.5 rounded text-xs font-medium"
                    >
                      Shop Collection
                    </button>
                    {!user && (
                      <button
                        type="button"
                        onClick={signInWithGoogle}
                        className="border border-primary text-primary px-5 py-2.5 rounded text-xs font-medium"
                      >
                        Sign in
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                orders.map((ord) => {
                  const firstItem = ord.items[0];
                  return (
                    <article
                      key={ord.id}
                      className="bg-surface-container-low border border-outline/20 p-6 rounded-lg"
                    >
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 pb-4 border-b border-outline/12">
                        <div>
                          <span className="text-xs text-secondary font-semibold tracking-wider">
                            Order {ord.orderNumber}
                          </span>
                          <h3 className="font-serif text-lg text-on-surface">
                            Placed on {ord.createdAtLabel || 'Recently'}
                          </h3>
                        </div>
                        <div className="flex items-center gap-3 text-xs">
                          <span className={STATUS_STYLE[ord.status] || 'text-on-surface'}>
                            {ord.status}
                          </span>
                          <span aria-hidden="true" className="text-outline">
                            ·
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setTrackedOrderId(ord.id);
                              onTabChange('tracking');
                            }}
                            className="border border-primary text-primary px-3 py-1.5 rounded font-medium hover:bg-primary hover:text-on-primary transition-colors"
                          >
                            Live Tracking
                          </button>
                          {user && ord.status === 'Pending' && (
                            <button
                              type="button"
                              onClick={() => cancelOwnOrder(ord.id)}
                              className="text-error hover:underline font-medium"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                        <div className="flex items-center gap-4 md:col-span-2">
                          {firstItem && (
                            <div className="w-16 h-20 bg-surface-variant rounded overflow-hidden shrink-0">
                              <SafeImage
                                src={firstItem.imageUrl}
                                alt={firstItem.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                          <div>
                            <h4 className="font-sans text-sm font-semibold text-on-surface">
                              {firstItem?.title || 'Boutique Order'}
                            </h4>
                            {firstItem && (
                              <p className="text-xs text-on-surface-variant mt-0.5">
                                Size: {firstItem.size} · Color: {firstItem.color} · Qty:{' '}
                                {firstItem.quantity}
                              </p>
                            )}
                            {ord.items.length > 1 && (
                              <p className="text-xs text-on-surface-variant mt-1">
                                + {ord.items.length - 1} more{' '}
                                {ord.items.length - 1 === 1 ? 'item' : 'items'}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="text-left md:text-right tabular-nums">
                          <span className="text-xs text-on-surface-variant">Total Amount</span>
                          <div className="font-serif text-xl font-medium text-on-surface">
                            {formatPrice(ord.total, currency)}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          )}

          {/* TAB: Order Tracking (5-step timeline matching Stitch design) */}
          {activeTab === 'tracking' && (
            <div className="bg-surface-container-low border border-outline/20 p-6 sm:p-8 rounded-lg space-y-6">
              {!trackedOrder ? (
                <div className="py-10 text-center space-y-3">
                  <Truck size={30} strokeWidth={1.5} className="text-outline mx-auto" />
                  <h2 className="font-serif text-xl text-primary">No Active Shipments</h2>
                  <p className="text-xs text-on-surface-variant max-w-sm mx-auto">
                    Place an order to monitor live fulfillment milestones and waybill details here.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('shop')}
                    className="bg-primary text-on-primary px-5 py-2.5 rounded text-xs font-medium"
                  >
                    Explore Collection
                  </button>
                </div>
              ) : (
                <>
                  {orders.length > 1 && (
                    <div className="flex items-center gap-3 text-xs">
                      <label htmlFor="track-select" className="text-on-surface-variant">
                        Select Order:
                      </label>
                      <select
                        id="track-select"
                        value={trackedOrder.id}
                        onChange={(e) => setTrackedOrderId(e.target.value)}
                        className="bg-surface border border-outline/30 rounded px-3 py-1.5 text-xs focus:outline-none focus:border-primary"
                      >
                        {orders.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.orderNumber} — {o.status}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-5 border-b border-outline/12">
                    <div>
                      <span className="text-xs text-secondary font-semibold tracking-wider">
                        Tracking Order {trackedOrder.orderNumber}
                      </span>
                      <h2 className="font-serif text-xl text-on-surface mt-0.5">
                        {trackedOrder.status === 'Cancelled'
                          ? 'This order was cancelled'
                          : `Estimated Delivery: ${trackedOrder.estimatedDelivery}`}
                      </h2>
                    </div>
                    <span className={`text-sm ${STATUS_STYLE[trackedOrder.status]}`}>
                      {trackedOrder.status}
                    </span>
                  </div>

                  {/* 5-step progress timeline */}
                  {trackedOrder.status !== 'Cancelled' && (
                    <div className="py-4">
                      <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-6 md:gap-0">
                        <div className="hidden md:block absolute top-4 left-8 right-8 h-0.5 bg-outline/20 z-0" />
                        {ORDER_STATUS_STEPS.map((step, idx) => {
                          const currentIdx = getStepIndex(trackedOrder.status);
                          const completed = idx < currentIdx;
                          const active = idx === currentIdx;
                          const label = step === 'Pending' ? 'Order Placed' : step;

                          return (
                            <div
                              key={step}
                              className="relative z-10 flex md:flex-col items-center gap-4 md:gap-2 text-left md:text-center md:flex-1"
                            >
                              <div
                                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                                  completed
                                    ? 'bg-primary text-on-primary'
                                    : active
                                    ? 'bg-secondary text-on-secondary ring-4 ring-secondary-container'
                                    : 'bg-surface-variant text-on-surface-variant'
                                }`}
                              >
                                {completed ? (
                                  <Check size={15} />
                                ) : active ? (
                                  <Truck size={14} />
                                ) : (
                                  idx + 1
                                )}
                              </div>
                              <div>
                                <div
                                  className={`text-xs font-semibold ${
                                    active
                                      ? 'text-secondary'
                                      : completed
                                      ? 'text-on-surface'
                                      : 'text-on-surface-variant'
                                  }`}
                                >
                                  {label}
                                </div>
                                <div className="text-[11px] text-outline mt-0.5">
                                  {completed
                                    ? 'Completed'
                                    : active
                                    ? 'In Progress'
                                    : 'Pending'}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="p-4 bg-surface border border-outline/15 rounded flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <span className="text-xs text-on-surface-variant">
                        Courier Partner: {trackedOrder.courier}
                      </span>
                      <p className="text-sm font-semibold text-on-surface font-mono mt-0.5">
                        Waybill # {trackedOrder.waybill}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(trackedOrder.waybill);
                        showToast(`Copied waybill ${trackedOrder.waybill}`, 'success');
                      }}
                      className="bg-primary text-on-primary px-4 py-2 rounded text-xs font-medium hover:bg-secondary transition-colors"
                    >
                      Copy Waybill
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB: Wishlist */}
          {activeTab === 'wishlist' && (
            <div>
              {savedProducts.length === 0 ? (
                <div className="bg-surface-container-low border border-outline/20 p-10 rounded-lg text-center space-y-3">
                  <Heart size={30} strokeWidth={1.5} className="text-outline mx-auto" />
                  <h2 className="font-serif text-xl text-primary">Your Wishlist is Empty</h2>
                  <p className="text-xs text-on-surface-variant max-w-sm mx-auto">
                    Tap the heart icon on any piece while browsing to curate your personal edit.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('shop')}
                    className="bg-primary text-on-primary px-5 py-2.5 rounded text-xs font-medium"
                  >
                    Browse Boutique
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {savedProducts.map((item) => (
                    <div
                      key={item.id}
                      className="bg-surface-container-low border border-outline/20 rounded-lg overflow-hidden group"
                    >
                      <div
                        onClick={() => onSelectProduct(item)}
                        className="relative h-64 bg-surface-variant overflow-hidden cursor-pointer"
                      >
                        <SafeImage
                          src={item.imageUrl}
                          fallbackSrc={item.fallbackImage}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWishlist(item.id);
                          }}
                          aria-label={`Remove ${item.title} from wishlist`}
                          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-surface/90 flex items-center justify-center text-primary hover:bg-primary hover:text-on-primary transition-colors"
                        >
                          <Heart size={15} className="fill-current" />
                        </button>
                      </div>
                      <div className="p-4">
                        <h3
                          onClick={() => onSelectProduct(item)}
                          className="font-serif text-lg text-on-surface cursor-pointer hover:underline"
                        >
                          {item.title}
                        </h3>
                        <p className="text-sm text-on-surface-variant mb-4 tabular-nums">
                          {formatPrice(item.price, currency)}
                        </p>
                        <button
                          type="button"
                          disabled={item.stock <= 0}
                          onClick={() =>
                            addToCart(
                              item,
                              item.colors[0]?.name || 'Standard',
                              item.sizes[0] || 'One Size',
                              1
                            )
                          }
                          className="w-full bg-primary text-on-primary py-2.5 rounded text-xs font-medium hover:bg-secondary disabled:opacity-40 transition-colors flex items-center justify-center gap-2"
                        >
                          <ShoppingBag size={15} />
                          <span>{item.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: Saved Addresses */}
          {activeTab === 'addresses' && (
            <div className="space-y-5">
              <div className="flex justify-between items-center">
                <h2 className="font-serif text-xl text-on-surface">Saved Delivery Addresses</h2>
                {user && (
                  <button
                    type="button"
                    onClick={() => setShowAddrForm((v) => !v)}
                    className="bg-primary text-on-primary px-4 py-2 rounded text-xs font-medium hover:bg-secondary transition-colors inline-flex items-center gap-1"
                  >
                    <Plus size={14} />
                    <span>{showAddrForm ? 'Cancel' : 'Add New Address'}</span>
                  </button>
                )}
              </div>

              {!user ? (
                <div className="bg-surface-container-low border border-outline/20 p-10 rounded-lg text-center space-y-3">
                  <p className="text-sm text-on-surface-variant">
                    Sign in with Google to save and manage delivery addresses.
                  </p>
                  <button
                    type="button"
                    onClick={signInWithGoogle}
                    className="bg-primary text-on-primary px-5 py-2.5 rounded text-xs font-medium"
                  >
                    Sign in with Google
                  </button>
                </div>
              ) : (
                <>
                  {showAddrForm && (
                    <form
                      onSubmit={handleCreateAddress}
                      className="bg-surface-container-low border border-outline/20 p-6 rounded-lg grid grid-cols-1 sm:grid-cols-2 gap-3.5"
                    >
                      <input
                        required
                        value={newLabel}
                        onChange={(e) => setNewLabel(e.target.value)}
                        placeholder="Label (Home, Office)"
                        className="bg-surface border border-outline/35 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                      />
                      <input
                        required
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="Full Name"
                        className="bg-surface border border-outline/35 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                      />
                      <input
                        required
                        value={newLine1}
                        onChange={(e) => setNewLine1(e.target.value)}
                        placeholder="Street Address, Building / Villa"
                        className="sm:col-span-2 bg-surface border border-outline/35 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                      />
                      <input
                        required
                        value={newCity}
                        onChange={(e) => setNewCity(e.target.value)}
                        placeholder="City"
                        className="bg-surface border border-outline/35 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                      />
                      <input
                        value={newState}
                        onChange={(e) => setNewState(e.target.value)}
                        placeholder="State / Region"
                        className="bg-surface border border-outline/35 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                      />
                      <input
                        value={newPostal}
                        onChange={(e) => setNewPostal(e.target.value)}
                        placeholder="Postal Code"
                        className="bg-surface border border-outline/35 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                      />
                      <input
                        required
                        value={newCountry}
                        onChange={(e) => setNewCountry(e.target.value)}
                        placeholder="Country"
                        className="bg-surface border border-outline/35 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                      />
                      <input
                        required
                        value={newPhone}
                        onChange={(e) => setNewPhone(e.target.value)}
                        placeholder="Phone Number"
                        className="sm:col-span-2 bg-surface border border-outline/35 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                      />
                      <div className="sm:col-span-2 flex justify-end gap-2">
                        <button
                          type="submit"
                          className="bg-primary text-on-primary px-5 py-2 rounded text-xs font-medium hover:opacity-90"
                        >
                          Save Address
                        </button>
                      </div>
                    </form>
                  )}

                  {addresses.length === 0 ? (
                    <div className="bg-surface-container-low border border-outline/20 p-8 rounded-lg text-center text-xs text-on-surface-variant">
                      No saved addresses yet. Add your home or office address for faster checkout.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {addresses.map((addr) => (
                        <div
                          key={addr.id}
                          className={`bg-surface-container-low p-5 rounded-lg relative border ${
                            addr.isDefault ? 'border-primary' : 'border-outline/20'
                          }`}
                        >
                          {addr.isDefault && (
                            <span className="absolute top-4 right-4 text-[11px] font-semibold text-secondary">
                              Default
                            </span>
                          )}
                          <h3 className="font-sans text-sm font-semibold text-on-surface mb-1.5 pr-14">
                            {addr.fullName} ({addr.label})
                          </h3>
                          <p className="text-xs text-on-surface-variant leading-relaxed">
                            {addr.line1}
                            <br />
                            {addr.city}
                            {addr.state ? `, ${addr.state}` : ''}
                            {addr.postalCode ? ` - ${addr.postalCode}` : ''}
                            <br />
                            {addr.country}
                            <br />
                            Phone: {addr.phone}
                          </p>
                          <div className="mt-4 pt-3 border-t border-outline/12 flex gap-4 text-xs">
                            {!addr.isDefault && (
                              <button
                                type="button"
                                onClick={() => setDefaultAddress(addr.id)}
                                className="text-primary font-semibold hover:underline"
                              >
                                Set as Default
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => deleteAddress(addr.id)}
                              className="text-error hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* TAB: Account Settings */}
          {activeTab === 'settings' && (
            <div className="bg-surface-container-low border border-outline/20 p-6 sm:p-8 rounded-lg space-y-6">
              <h2 className="font-serif text-xl text-on-surface pb-3 border-b border-outline/12">
                Security &amp; Preferences
              </h2>
              <div className="space-y-2">
                <h3 className="font-sans text-sm font-semibold text-on-surface">
                  Authentication Provider
                </h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  {user
                    ? `Your ZEHRA MODEST account is secured with verified Google Sign-In (${user.email}). Manage your password and two-factor authentication directly in your Google Account.`
                    : 'Sign in with Google to configure account notification preferences.'}
                </p>
              </div>

              {user && (
                <div className="pt-5 border-t border-outline/12 space-y-4">
                  <h3 className="font-sans text-sm font-semibold text-on-surface">
                    Email Notifications
                  </h3>
                  <div className="space-y-3 text-sm">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notifyOrders}
                        onChange={(e) => {
                          const v = e.target.checked;
                          setNotifyOrders(v);
                          updateNotificationPrefs(v, notifyPromos);
                        }}
                        className="rounded border-outline accent-black"
                      />
                      <span className="text-on-surface">
                        Order status updates and shipping notifications
                      </span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notifyPromos}
                        onChange={(e) => {
                          const v = e.target.checked;
                          setNotifyPromos(v);
                          updateNotificationPrefs(notifyOrders, v);
                        }}
                        className="rounded border-outline accent-black"
                      />
                      <span className="text-on-surface">
                        Exclusive new modest collection launches and private sales
                      </span>
                    </label>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
};
