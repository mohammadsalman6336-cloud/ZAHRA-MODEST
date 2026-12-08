import React from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../data/catalog';
import { Product } from '../types';
import { SafeImage } from './SafeImage';
import { StarRating } from './StarRating';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  compact?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onSelect,
  compact = false,
}) => {
  const { currency, addToCart, wishlist, toggleWishlist } = useStore();
  const isSaved = wishlist.includes(product.id);
  const outOfStock = product.stock <= 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (outOfStock) return;
    const defaultColor = product.colors[0]?.name || 'Standard';
    const defaultSize = product.sizes[0] || 'One Size';
    addToCart(product, defaultColor, defaultSize, 1);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <article
      onClick={() => onSelect(product)}
      className="group bg-surface rounded-md border border-outline/20 overflow-hidden flex flex-col justify-between cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-surface-container">
        {product.badge && (
          <span className="absolute top-2.5 left-2.5 z-10 bg-primary text-on-primary text-[11px] font-medium tracking-wide px-2 py-0.5 rounded-sm">
            {product.badge}
          </span>
        )}
        {outOfStock && !product.badge && (
          <span className="absolute top-2.5 left-2.5 z-10 bg-inverse-surface text-inverse-on-surface text-[11px] font-medium px-2 py-0.5 rounded-sm">
            Sold Out
          </span>
        )}
        <SafeImage
          src={product.imageUrl}
          fallbackSrc={product.fallbackImage}
          alt={product.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={isSaved ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
          className={`absolute bottom-3 right-3 w-9 h-9 rounded-full shadow-sm flex items-center justify-center transition-colors ${
            isSaved
              ? 'bg-primary text-on-primary'
              : 'bg-surface/95 text-primary hover:bg-primary hover:text-on-primary'
          }`}
        >
          <Heart size={15} className={isSaved ? 'fill-current' : ''} />
        </button>
      </div>

      <div className="p-4 flex flex-col flex-1 justify-between gap-2">
        <div className="space-y-1">
          {!compact && <StarRating rating={product.rating} size={12} />}
          <h3 className="font-serif text-base sm:text-lg font-medium text-primary leading-snug line-clamp-1">
            {product.title}
          </h3>
          {compact && product.subtitle && (
            <p className="text-xs text-outline line-clamp-1">{product.subtitle}</p>
          )}
          <div className="flex items-baseline gap-2 pt-0.5 tabular-nums">
            <span className="font-semibold text-sm sm:text-base text-primary">
              {formatPrice(product.price, currency)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-on-surface-variant line-through text-xs">
                {formatPrice(product.originalPrice, currency)}
              </span>
            )}
          </div>
        </div>

        {compact ? (
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={outOfStock}
              aria-label={`Add ${product.title} to bag`}
              className="bg-primary text-on-primary p-2.5 rounded hover:opacity-90 disabled:opacity-40 transition-opacity"
            >
              <ShoppingBag size={15} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={outOfStock}
            className="mt-2 w-full bg-primary text-on-primary py-2.5 px-4 rounded text-xs sm:text-sm font-medium tracking-wide hover:opacity-90 disabled:opacity-40 transition-opacity whitespace-nowrap"
          >
            {outOfStock ? 'Out of Stock' : 'Add to Cart'}
          </button>
        )}
      </div>
    </article>
  );
};
