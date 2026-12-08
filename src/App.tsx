/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { CartDrawer } from './components/CartDrawer';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { AccountPage } from './pages/AccountPage';
import { AboutPage, ContactPage } from './pages/AboutContactPages';
import { AdminPortal } from './pages/AdminPortal';
import { AccountTab, AppRoute, Product } from './types';

function AppShell() {
  const { products, toast, dismissToast } = useStore();
  const [route, setRoute] = useState<AppRoute>('home');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProductId, setSelectedProductId] = useState<string>(
    products[0]?.id || 'classic-black-hijab'
  );
  const [accountTab, setAccountTab] = useState<AccountTab>('profile');

  const navigate = useCallback(
    (nextRoute: AppRoute, options?: { category?: string; accountTab?: AccountTab }) => {
      if (options?.category !== undefined) {
        setActiveCategory(options.category);
      } else if (nextRoute === 'shop' && route !== 'shop' && route !== 'categories') {
        setActiveCategory('All');
      }
      if (options?.accountTab) {
        setAccountTab(options.accountTab);
      }
      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [route]
  );

  const handleSelectProduct = useCallback((product: Product) => {
    setSelectedProductId(product.id);
    setRoute('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (!products.some((p) => p.id === selectedProductId) && products.length > 0) {
      setSelectedProductId(products[0].id);
    }
  }, [products, selectedProductId]);

  const currentProduct =
    products.find((p) => p.id === selectedProductId) || products[0];

  const isAdminRoute =
    route === 'admin-dashboard' ||
    route === 'admin-products' ||
    route === 'admin-orders' ||
    route === 'admin-customers' ||
    route === 'admin-banners';

  return (
    <>
      {isAdminRoute ? (
        <AdminPortal route={route} onNavigate={navigate} />
      ) : (
        <div className="min-h-screen flex flex-col bg-background text-on-background">
          <Navbar
            route={route}
            onNavigate={navigate}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />

          {route === 'home' && (
            <HomePage onNavigate={navigate} onSelectProduct={handleSelectProduct} />
          )}

          {(route === 'shop' || route === 'categories') && (
            <ShopPage
              mode={route}
              activeCategory={activeCategory}
              onCategoryChange={setActiveCategory}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSelectProduct={handleSelectProduct}
            />
          )}

          {route === 'product' && currentProduct && (
            <ProductDetailPage
              product={currentProduct}
              onNavigate={navigate}
              onSelectProduct={handleSelectProduct}
            />
          )}

          {route === 'checkout' && (
            <CheckoutPage
              onNavigate={navigate}
              onOrderConfirmed={() => navigate('confirmation')}
            />
          )}

          {route === 'confirmation' && (
            <OrderConfirmationPage onNavigate={navigate} />
          )}

          {route === 'account' && (
            <AccountPage
              activeTab={accountTab}
              onTabChange={setAccountTab}
              onNavigate={navigate}
              onSelectProduct={handleSelectProduct}
            />
          )}

          {route === 'about' && <AboutPage onNavigate={navigate} />}
          {route === 'contact' && <ContactPage />}

          <Footer onNavigate={navigate} />

          <MobileBottomNav
            route={route}
            accountTab={accountTab}
            onNavigate={navigate}
          />

          <CartDrawer
            onCheckout={() => navigate('checkout')}
            onShop={() => navigate('shop')}
          />
        </div>
      )}

      {/* Subtle Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-20 md:bottom-6 right-5 z-50 max-w-xs px-4 py-3 rounded shadow-lg text-xs font-medium flex items-center gap-3 border ${
            toast.tone === 'error'
              ? 'bg-error text-on-error border-error'
              : 'bg-inverse-surface text-inverse-on-surface border-outline/20'
          }`}
        >
          <span className="flex-1">{toast.text}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="opacity-75 hover:opacity-100"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
