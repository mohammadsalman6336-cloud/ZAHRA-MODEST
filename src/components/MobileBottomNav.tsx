import React from 'react';
import { Home, Store, LayoutGrid, Heart, User } from 'lucide-react';
import { AccountTab, AppRoute } from '../types';

interface MobileBottomNavProps {
  route: AppRoute;
  accountTab: AccountTab;
  onNavigate: (route: AppRoute, options?: { accountTab?: AccountTab }) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  route,
  accountTab,
  onNavigate,
}) => {
  // Keep hidden on checkout (uses sticky bottom pay bar) and desktop
  if (route === 'checkout' || route.startsWith('admin-')) return null;

  const items: {
    id: string;
    label: string;
    icon: React.ReactNode;
    active: boolean;
    onClick: () => void;
  }[] = [
    {
      id: 'home',
      label: 'Home',
      icon: <Home size={19} strokeWidth={route === 'home' ? 2.2 : 1.6} />,
      active: route === 'home',
      onClick: () => onNavigate('home'),
    },
    {
      id: 'shop',
      label: 'Shop',
      icon: <Store size={19} strokeWidth={route === 'shop' || route === 'product' ? 2.2 : 1.6} />,
      active: route === 'shop' || route === 'product',
      onClick: () => onNavigate('shop'),
    },
    {
      id: 'categories',
      label: 'Categories',
      icon: <LayoutGrid size={19} strokeWidth={route === 'categories' ? 2.2 : 1.6} />,
      active: route === 'categories',
      onClick: () => onNavigate('categories'),
    },
    {
      id: 'wishlist',
      label: 'Wishlist',
      icon: (
        <Heart
          size={19}
          strokeWidth={route === 'account' && accountTab === 'wishlist' ? 2.2 : 1.6}
          className={route === 'account' && accountTab === 'wishlist' ? 'fill-primary' : ''}
        />
      ),
      active: route === 'account' && accountTab === 'wishlist',
      onClick: () => onNavigate('account', { accountTab: 'wishlist' }),
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: (
        <User
          size={19}
          strokeWidth={route === 'account' && accountTab !== 'wishlist' ? 2.2 : 1.6}
        />
      ),
      active: route === 'account' && accountTab !== 'wishlist',
      onClick: () => onNavigate('account', { accountTab: 'profile' }),
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-30 bg-surface border-t border-outline/15 shadow-[0_-4px_20px_rgba(0,0,0,0.04)] md:hidden"
    >
      <div className="grid grid-cols-5 h-15 items-center px-1">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={item.onClick}
            className={`flex flex-col items-center justify-center h-full transition-colors ${
              item.active ? 'text-primary font-semibold' : 'text-on-surface-variant'
            }`}
          >
            {item.icon}
            <span className="text-[10px] mt-0.5 leading-none">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};
