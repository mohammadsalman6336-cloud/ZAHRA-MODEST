import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  ShoppingBag,
  Menu,
  X,
  User as UserIcon,
  Globe,
  ShieldCheck,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CURRENCY_CONFIG, LOCAL_ASSETS } from '../data/catalog';
import { AccountTab, AppRoute, CurrencyCode } from '../types';
import { SafeImage } from './SafeImage';

interface NavbarProps {
  route: AppRoute;
  onNavigate: (route: AppRoute, options?: { category?: string; accountTab?: AccountTab }) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

const CURRENCIES: CurrencyCode[] = ['INR', 'USD', 'AED', 'EUR', 'GBP'];

export const Navbar: React.FC<NavbarProps> = ({
  route,
  onNavigate,
  searchQuery,
  onSearchChange,
}) => {
  const {
    currency,
    setCurrency,
    cartCount,
    setIsCartOpen,
    user,
    isAdmin,
    signInWithGoogle,
    signOut,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const currencyRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (currencyRef.current && !currencyRef.current.contains(e.target as Node)) {
        setCurrencyOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  const navLinks: { label: string; target: AppRoute }[] = [
    { label: 'Home', target: 'home' },
    { label: 'Shop', target: 'shop' },
    { label: 'Categories', target: 'categories' },
    { label: 'About', target: 'about' },
    { label: 'Contact', target: 'contact' },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate('shop');
    setSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-surface border-b border-outline/20">
      <div className="flex justify-between items-center gap-6 w-full px-6 py-3.5 max-w-7xl mx-auto">
        {/* Zone 1: Brand wordmark / logo */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 group focus-visible:outline-2 focus-visible:outline-offset-4"
          aria-label="ZEHRA MODEST Home"
        >
          <SafeImage
            src={LOCAL_ASSETS.logo}
            alt="ZEHRA MODEST"
            className="h-10 w-10 object-contain rounded-sm"
            loading="eager"
          />
          <span className="font-serif text-lg sm:text-xl font-bold tracking-wider text-primary whitespace-nowrap">
            ZEHRA MODEST
          </span>
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
          {navLinks.map((link) => {
            const active =
              route === link.target || (link.target === 'shop' && route === 'product');
            return (
              <button
                key={link.target}
                type="button"
                onClick={() => onNavigate(link.target)}
                className={`text-sm font-medium tracking-wide whitespace-nowrap shrink-0 pb-0.5 transition-colors duration-150 ${
                  active
                    ? 'text-primary border-b-2 border-primary font-semibold'
                    : 'text-on-surface-variant hover:text-primary border-b-2 border-transparent'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Functional utility actions */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Currency selector */}
          <div className="relative" ref={currencyRef}>
            <button
              type="button"
              onClick={() => setCurrencyOpen((o) => !o)}
              aria-label="Select currency"
              className="flex items-center gap-1 px-2 py-2 text-xs font-medium text-on-surface-variant hover:text-primary transition-colors whitespace-nowrap"
            >
              <Globe size={17} strokeWidth={1.6} />
              <span className="hidden sm:inline">{currency}</span>
              <ChevronDown size={13} className="hidden sm:inline opacity-60" />
            </button>
            {currencyOpen && (
              <div className="absolute right-0 mt-1.5 w-36 bg-surface-container-lowest border border-outline/20 rounded-md shadow-lg py-1 z-50">
                {CURRENCIES.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setCurrency(code);
                      setCurrencyOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition-colors ${
                      currency === code
                        ? 'bg-surface-container text-primary font-semibold'
                        : 'text-on-surface-variant hover:bg-surface-container-low hover:text-primary'
                    }`}
                  >
                    <span>{CURRENCY_CONFIG[code].label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Search trigger */}
          <button
            type="button"
            onClick={() => setSearchOpen((o) => !o)}
            aria-label="Search products"
            className="p-2 text-on-surface-variant hover:text-primary transition-colors"
          >
            {searchOpen ? <X size={19} strokeWidth={1.6} /> : <Search size={19} strokeWidth={1.6} />}
          </button>

          {/* Account menu */}
          <div className="relative hidden sm:block" ref={accountRef}>
            <button
              type="button"
              onClick={() => setAccountMenuOpen((o) => !o)}
              aria-label="Customer account"
              className="p-2 text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1.5"
            >
              <UserIcon size={19} strokeWidth={1.6} />
              {user && (
                <span className="hidden lg:inline text-xs font-medium text-primary max-w-[90px] truncate">
                  {user.displayName?.split(' ')[0] || 'Account'}
                </span>
              )}
            </button>
            {accountMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-52 bg-surface-container-lowest border border-outline/20 rounded-md shadow-lg py-1.5 z-50">
                {user ? (
                  <>
                    <div className="px-3.5 py-2 border-b border-outline/15">
                      <p className="text-xs font-semibold text-primary truncate">
                        {user.displayName || 'Customer'}
                      </p>
                      <p className="text-[11px] text-on-surface-variant truncate">{user.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('account', { accountTab: 'profile' });
                        setAccountMenuOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs text-on-surface hover:bg-surface-container-low transition-colors"
                    >
                      My Account & Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('account', { accountTab: 'orders' });
                        setAccountMenuOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs text-on-surface hover:bg-surface-container-low transition-colors"
                    >
                      My Orders & Tracking
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('account', { accountTab: 'wishlist' });
                        setAccountMenuOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs text-on-surface hover:bg-surface-container-low transition-colors"
                    >
                      Saved Wishlist
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('admin-dashboard');
                        setAccountMenuOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs text-secondary font-medium hover:bg-surface-container-low transition-colors flex items-center gap-2 border-t border-outline/10 mt-1 pt-2"
                    >
                      <ShieldCheck size={14} />
                      <span>{isAdmin ? 'Admin Console' : 'Admin Preview'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        signOut();
                        setAccountMenuOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs text-error hover:bg-error-container/25 transition-colors flex items-center gap-2"
                    >
                      <LogOut size={14} />
                      <span>Sign Out</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        signInWithGoogle();
                        setAccountMenuOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2.5 text-xs font-semibold text-primary hover:bg-surface-container-low transition-colors"
                    >
                      Sign in with Google
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('account', { accountTab: 'orders' });
                        setAccountMenuOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs text-on-surface-variant hover:bg-surface-container-low transition-colors"
                    >
                      Track an Order
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('account', { accountTab: 'wishlist' });
                        setAccountMenuOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs text-on-surface-variant hover:bg-surface-container-low transition-colors"
                    >
                      Wishlist
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('admin-dashboard');
                        setAccountMenuOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs text-secondary hover:bg-surface-container-low transition-colors border-t border-outline/10 mt-1 pt-2 flex items-center gap-1.5"
                    >
                      <ShieldCheck size={14} />
                      <span>Admin Dashboard</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Shopping Bag */}
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Shopping bag with ${cartCount} items`}
            className="p-2 text-on-surface-variant hover:text-primary transition-colors relative"
          >
            <ShoppingBag size={19} strokeWidth={1.6} />
            {cartCount > 0 && (
              <span className="absolute top-0.5 right-0.5 bg-primary text-on-primary text-[10px] font-semibold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            )}
          </button>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 text-on-surface-variant hover:text-primary transition-colors"
          >
            {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-outline/15 bg-surface-container-low">
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-3xl mx-auto px-6 py-3 flex items-center gap-3"
          >
            <Search size={17} className="text-outline shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search chiffon hijabs, niqabs, silk abayas, stoles..."
              className="flex-1 bg-transparent text-sm text-on-surface placeholder:text-outline focus:outline-none py-1"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="text-xs text-outline hover:text-primary"
              >
                Clear
              </button>
            )}
            <button
              type="submit"
              className="bg-primary text-on-primary px-4 py-1.5 rounded text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-outline/15 bg-surface px-6 py-4 space-y-2 shadow-lg">
          {navLinks.map((link) => (
            <button
              key={link.target}
              type="button"
              onClick={() => {
                onNavigate(link.target);
                setMobileMenuOpen(false);
              }}
              className={`block w-full text-left py-2 text-sm font-medium ${
                route === link.target ? 'text-primary font-semibold' : 'text-on-surface-variant'
              }`}
            >
              {link.label}
            </button>
          ))}
          <div className="pt-2 mt-2 border-t border-outline/15 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                onNavigate('account', { accountTab: 'profile' });
                setMobileMenuOpen(false);
              }}
              className="text-left py-1.5 text-sm text-on-surface-variant"
            >
              {user ? `My Account (${user.displayName?.split(' ')[0] || 'Profile'})` : 'My Account & Orders'}
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigate('admin-dashboard');
                setMobileMenuOpen(false);
              }}
              className="text-left py-1.5 text-sm text-secondary font-medium"
            >
              Admin Dashboard
            </button>
            {user ? (
              <button
                type="button"
                onClick={() => {
                  signOut();
                  setMobileMenuOpen(false);
                }}
                className="text-left py-1.5 text-sm text-error"
              >
                Sign Out
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  signInWithGoogle();
                  setMobileMenuOpen(false);
                }}
                className="mt-1 bg-primary text-on-primary py-2.5 px-4 rounded text-xs font-medium text-center"
              >
                Sign in with Google
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
