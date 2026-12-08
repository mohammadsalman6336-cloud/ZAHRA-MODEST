import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { COLLECTION_TILES } from '../data/catalog';
import { PRODUCT_CATEGORIES, Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';

interface ShopPageProps {
  mode: 'shop' | 'categories';
  activeCategory: string;
  onCategoryChange: (cat: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectProduct: (product: Product) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export const ShopPage: React.FC<ShopPageProps> = ({
  mode,
  activeCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  onSelectProduct,
}) => {
  const { products, loadingProducts } = useStore();
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (activeCategory !== 'All' && p.category !== activeCategory) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (q) {
        const hay = `${p.title} ${p.category} ${p.subtitle || ''} ${p.sku} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [products, activeCategory, searchQuery, sortBy, inStockOnly]);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { All: products.length };
    for (const c of PRODUCT_CATEGORIES) {
      map[c] = products.filter((p) => p.category === c).length;
    }
    return map;
  }, [products]);

  return (
    <main className="max-w-7xl w-full mx-auto px-6 py-10 flex-1">
      <div className="mb-8">
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-primary">
          {mode === 'categories'
            ? 'Curated Categories'
            : activeCategory === 'All'
            ? 'The Boutique Collection'
            : activeCategory}
        </h1>
        <p className="text-sm text-on-surface-variant mt-1.5 max-w-2xl">
          {mode === 'categories'
            ? 'Browse ZEHRA MODEST by silhouette and fabric craft — from everyday breathable hijabs to evening silk abayas.'
            : 'Refined modest silhouettes crafted from breathable chiffon, beechwood modal, crepe georgette, and silk.'}
        </p>
      </div>

      {/* Category visual cards when in Categories view */}
      {mode === 'categories' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-12">
          {COLLECTION_TILES.map((tile) => (
            <button
              key={tile.title}
              type="button"
              onClick={() => onCategoryChange(tile.category)}
              className={`group relative rounded-md overflow-hidden aspect-[4/3] flex flex-col justify-end p-5 text-left border transition-all ${
                activeCategory === tile.category
                  ? 'border-primary ring-1 ring-primary'
                  : 'border-outline/20'
              }`}
            >
              <SafeImage
                src={tile.imageUrl}
                fallbackSrc={tile.fallbackImage}
                alt={tile.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/85 via-primary/30 to-transparent" />
              <div className="relative z-10 text-on-primary">
                <h2 className="font-serif text-lg font-medium">{tile.title}</h2>
                <p className="text-[11px] text-surface-variant mt-0.5 line-clamp-1">
                  {tile.description}
                </p>
                <span className="text-[11px] text-secondary-container mt-1 inline-block tabular-nums">
                  {categoryCounts[tile.category] || 0} pieces
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Filter & Sort Toolbar */}
      <div className="bg-surface-container-low border border-outline/15 rounded-md p-4 mb-8 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {(['All', ...PRODUCT_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryChange(cat)}
              className={`px-3.5 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                activeCategory === cat
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface text-on-surface-variant border border-outline/20 hover:border-primary hover:text-primary'
              }`}
            >
              {cat} ({categoryCounts[cat] || 0})
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-outline/12">
          <div className="relative flex-1 max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Filter by title, fabric, or SKU..."
              className="w-full bg-surface border border-outline/30 rounded pl-9 pr-8 py-2 text-xs text-on-surface focus:outline-none focus:border-primary"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear filter"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-outline hover:text-primary"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer text-on-surface-variant">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="rounded border-outline text-primary focus:ring-0"
              />
              <span>In stock only</span>
            </label>

            <div className="inline-flex items-center gap-2">
              <SlidersHorizontal size={14} className="text-outline" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort products"
                className="bg-surface border border-outline/30 rounded px-2.5 py-1.5 text-xs text-on-surface focus:outline-none focus:border-primary"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>

            <span className="text-on-surface-variant tabular-nums">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'result' : 'results'}
            </span>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {loadingProducts ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[0, 1, 2, 3].map((n) => (
            <div
              key={n}
              className="aspect-[3/4] rounded-md bg-surface-container animate-pulse"
            />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-surface-container-low border border-outline/15 rounded-md py-16 px-6 text-center space-y-3">
          <h2 className="font-serif text-xl text-primary">No matching pieces found</h2>
          <p className="text-xs text-on-surface-variant max-w-sm mx-auto">
            Try clearing your search term or selecting another collection category.
          </p>
          <button
            type="button"
            onClick={() => {
              onCategoryChange('All');
              onSearchChange('');
              setInStockOnly(false);
            }}
            className="mt-2 bg-primary text-on-primary px-5 py-2 rounded text-xs font-medium hover:opacity-90"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
            />
          ))}
        </div>
      )}
    </main>
  );
};
