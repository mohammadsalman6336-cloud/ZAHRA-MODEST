import React, { useState } from 'react';
import { ArrowRight, Truck, ShieldCheck, Headphones } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  COLLECTION_TILES,
  FREE_SHIPPING_THRESHOLD_INR,
  LOCAL_ASSETS,
  STITCH_IMAGES,
  formatPrice,
} from '../data/catalog';
import { AppRoute, Product, ProductCategory } from '../types';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';

interface HomePageProps {
  onNavigate: (route: AppRoute, options?: { category?: string }) => void;
  onSelectProduct: (product: Product) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onSelectProduct }) => {
  const { products, banners, currency } = useStore();
  const [mobileCategory, setMobileCategory] = useState<'All' | ProductCategory>('All');

  const heroBanner = banners.find((b) => b.slot === 'hero') || {
    kicker: 'Autumn / Winter 2026',
    headline: 'Elegance in Modesty',
    subheadline: 'Discover premium hijabs, niqabs and more at ZEHRA MODEST.',
    ctaLabel: 'Shop Now',
    imageUrl: STITCH_IMAGES.hero,
  };

  const newArrivalsBanner = banners.find((b) => b.slot === 'new_arrivals') || {
    kicker: 'New Season',
    headline: 'New Arrivals',
    subheadline:
      'Step into elegance with our latest curated drops designed for the modern modest woman.',
    ctaLabel: 'Explore Collection',
    imageUrl: STITCH_IMAGES.ivoryFabric,
  };

  const editorialBanner = banners.find((b) => b.slot === 'editorial') || {
    kicker: 'Craftsmanship',
    headline: 'The Art of Modest Drapery',
    subheadline:
      'Discover the heritage and meticulous attention to detail behind every ZEHRA MODEST creation.',
    ctaLabel: 'Read Our Story',
    imageUrl: STITCH_IMAGES.editorialDrape,
  };

  const bestSellers = products.filter((p) => p.featured).slice(0, 4);
  const displayBestSellers = bestSellers.length >= 4 ? bestSellers : products.slice(0, 4);

  const mobileFiltered =
    mobileCategory === 'All'
      ? products.slice(0, 4)
      : products.filter((p) => p.category === mobileCategory).slice(0, 4);

  return (
    <main className="w-full">
      {/* Desktop & Tablet Luxury Split Hero (matches Homepage Luxury Edition) */}
      <section className="max-w-7xl mx-auto px-6 pt-8 pb-6 md:py-10">
        <div className="relative bg-surface-container rounded-md overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch min-h-[440px] md:min-h-[500px]">
          <div className="relative z-20 md:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-center items-start gap-4 bg-gradient-to-t md:bg-gradient-to-r from-surface-container-high/95 via-surface-container/85 to-surface-container/30 md:to-transparent">
            {heroBanner.kicker && (
              <span className="text-xs font-medium tracking-widest text-secondary">
                {heroBanner.kicker}
              </span>
            )}
            <h1 className="font-serif text-4xl sm:text-5xl font-medium text-primary leading-[1.14] tracking-tight text-balance max-w-lg">
              {heroBanner.headline}
            </h1>
            <p className="text-sm sm:text-base text-on-surface-variant max-w-md leading-relaxed">
              {heroBanner.subheadline}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="mt-2 bg-primary text-on-primary px-6 py-3 rounded text-sm font-medium tracking-wide hover:opacity-90 transition-opacity inline-flex items-center gap-2 whitespace-nowrap"
            >
              <span>{heroBanner.ctaLabel}</span>
              <ArrowRight size={16} />
            </button>
          </div>
          <div className="absolute inset-0 md:relative md:col-span-6 h-full min-h-[380px]">
            <SafeImage
              src={heroBanner.imageUrl}
              fallbackSrc={LOCAL_ASSETS.heroBanner}
              alt="Luxury modest fashion draping of taupe and black chiffon hijabs"
              className="w-full h-full object-cover"
              loading="eager"
            />
          </div>
        </div>
      </section>

      {/* Value Proposition Bar */}
      <section className="max-w-7xl mx-auto px-6 py-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-surface-container-low px-6 py-5 rounded-md border border-outline/12">
          <div className="flex items-center gap-4">
            <Truck size={26} strokeWidth={1.5} className="text-secondary shrink-0" />
            <div>
              <h2 className="font-serif text-lg font-medium text-primary leading-tight">
                Free Shipping
              </h2>
              <p className="text-xs text-on-surface-variant mt-0.5">
                On orders above {formatPrice(FREE_SHIPPING_THRESHOLD_INR, currency)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 md:border-x md:border-outline/15 md:px-6">
            <ShieldCheck size={26} strokeWidth={1.5} className="text-secondary shrink-0" />
            <div>
              <h2 className="font-serif text-lg font-medium text-primary leading-tight">
                Secure Payments
              </h2>
              <p className="text-xs text-on-surface-variant mt-0.5">100% Secure Checkout</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Headphones size={26} strokeWidth={1.5} className="text-secondary shrink-0" />
            <div>
              <h2 className="font-serif text-lg font-medium text-primary leading-tight">
                24/7 Support
              </h2>
              <p className="text-xs text-on-surface-variant mt-0.5">We&apos;re here to help</p>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Curated Category Filter Bar (matches Mobile Homepage Stitch screen) */}
      <section className="md:hidden px-6 pt-6 pb-2">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-serif text-xl font-medium text-primary">Curated Categories</h2>
          <button
            type="button"
            onClick={() => onNavigate('categories')}
            className="text-xs text-on-surface-variant underline"
          >
            View All
          </button>
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {(['All', 'Hijabs', 'Abayas', 'Kaftans', 'Co-ords', 'Niqabs'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setMobileCategory(cat)}
              className={`px-4 py-2 rounded text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                mobileCategory === cat
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-variant text-on-surface-variant'
              }`}
            >
              {cat === 'All' ? 'All Designs' : cat}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3.5 mt-4">
          {mobileFiltered.map((p) => (
            <ProductCard key={p.id} product={p} onSelect={onSelectProduct} compact />
          ))}
        </div>
      </section>

      {/* Our Collections Section (4 portrait cards) */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        <div className="text-center mb-10">
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-primary mb-1.5">
            Our Collections
          </h2>
          <p className="text-sm sm:text-base text-on-surface-variant">
            Modest Fashion. Timeless Beauty.
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
          {COLLECTION_TILES.map((tile) => (
            <button
              key={tile.title}
              type="button"
              onClick={() => onNavigate('shop', { category: tile.category })}
              className="group relative rounded-md overflow-hidden bg-surface-container aspect-[3/4] flex flex-col justify-end p-5 text-center focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <SafeImage
                src={tile.imageUrl}
                fallbackSrc={tile.fallbackImage}
                alt={tile.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/20 to-transparent" />
              <span className="relative z-10 text-on-primary font-serif text-lg sm:text-xl font-medium tracking-wide">
                {tile.title}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* New Arrivals Split Feature Banner */}
      <section className="max-w-7xl mx-auto px-6 py-4">
        <div className="bg-surface-container-high rounded-md overflow-hidden p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            {newArrivalsBanner.kicker && (
              <span className="text-secondary text-xs font-medium tracking-widest mb-2 block">
                {newArrivalsBanner.kicker}
              </span>
            )}
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-primary mb-3">
              {newArrivalsBanner.headline}
            </h2>
            <p className="text-sm sm:text-base text-on-surface-variant mb-6 leading-relaxed">
              {newArrivalsBanner.subheadline}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="inline-flex items-center gap-2 bg-primary text-on-primary px-6 py-3 rounded text-sm font-medium tracking-wide hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <span>{newArrivalsBanner.ctaLabel}</span>
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="w-full md:w-1/2 flex justify-end">
            <div className="grid grid-cols-2 gap-3 w-full max-w-md">
              <div className="aspect-square rounded overflow-hidden bg-surface-container">
                <SafeImage
                  src={newArrivalsBanner.imageUrl || STITCH_IMAGES.ivoryFabric}
                  fallbackSrc={LOCAL_ASSETS.taupeHijab}
                  alt="Folded warm ivory chiffon fabric"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-square rounded overflow-hidden bg-surface-container">
                <SafeImage
                  src={STITCH_IMAGES.blackFabric}
                  fallbackSrc={LOCAL_ASSETS.heroBanner}
                  alt="Neatly folded deep black modest fabrics"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Best Sellers Section */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-3 mb-9">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-primary mb-1">
              Best Sellers
            </h2>
            <p className="text-sm sm:text-base text-on-surface-variant">
              Our most loved pieces by discerning customers
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="text-primary text-sm font-medium hover:underline inline-flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap"
          >
            <span>View All</span>
            <ArrowRight size={15} />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {displayBestSellers.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
            />
          ))}
        </div>
      </section>

      {/* Editorial Craftsmanship Teaser */}
      <section className="max-w-7xl mx-auto px-6 pb-14 pt-2">
        <div className="relative w-full min-h-[280px] sm:min-h-[320px] rounded-md overflow-hidden flex flex-col justify-end p-8 sm:p-12">
          <SafeImage
            src={editorialBanner.imageUrl}
            fallbackSrc={LOCAL_ASSETS.heroBanner}
            alt="Flowing silk and satin modest garments"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary/85 via-primary/40 to-transparent" />
          <div className="relative z-10 text-on-primary max-w-xl">
            {editorialBanner.kicker && (
              <span className="text-xs tracking-widest text-secondary-container font-medium block mb-1.5">
                {editorialBanner.kicker}
              </span>
            )}
            <h2 className="font-serif text-2xl sm:text-3xl font-medium">
              {editorialBanner.headline}
            </h2>
            <p className="text-xs sm:text-sm text-surface-variant mt-2 leading-relaxed">
              {editorialBanner.subheadline}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="mt-5 bg-surface text-primary px-5 py-2.5 rounded text-xs sm:text-sm font-medium hover:bg-surface-variant transition-colors"
            >
              {editorialBanner.ctaLabel}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};
