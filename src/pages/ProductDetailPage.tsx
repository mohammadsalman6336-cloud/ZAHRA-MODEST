import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronRight,
  ZoomIn,
  Minus,
  Plus,
  ShoppingBag,
  Truck,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  X,
  Heart,
  Star,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  DEFAULT_REVIEWS,
  FREE_SHIPPING_THRESHOLD_INR,
  formatPrice,
} from '../data/catalog';
import { AppRoute, Product, ProductReview } from '../types';
import { SafeImage } from '../components/SafeImage';
import { StarRating } from '../components/StarRating';
import { ProductCard } from '../components/ProductCard';

interface ProductDetailPageProps {
  product: Product;
  onNavigate: (route: AppRoute, options?: { category?: string }) => void;
  onSelectProduct: (product: Product) => void;
}

type DetailTab = 'description' | 'reviews' | 'shipping';

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  onNavigate,
  onSelectProduct,
}) => {
  const {
    products,
    currency,
    addToCart,
    wishlist,
    toggleWishlist,
    user,
    signInWithGoogle,
    fetchProductReviews,
    submitProductReview,
    showToast,
  } = useStore();

  const gallery = useMemo(() => {
    const base = product.gallery && product.gallery.length > 0 ? product.gallery : [product.imageUrl];
    return Array.from(new Set([product.imageUrl, ...base])).slice(0, 4);
  }, [product]);

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || 'Taupe');
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'One Size');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<DetailTab>('description');

  const [reviews, setReviews] = useState<ProductReview[]>(DEFAULT_REVIEWS);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setSelectedImageIdx(0);
    setSelectedColor(product.colors[0]?.name || 'Standard');
    setSelectedSize(product.sizes[0] || 'One Size');
    setQuantity(1);
    setActiveTab('description');

    let mounted = true;
    fetchProductReviews(product.id).then((remote) => {
      if (!mounted) return;
      setReviews(remote.length > 0 ? [...remote, ...DEFAULT_REVIEWS] : DEFAULT_REVIEWS);
    });
    return () => {
      mounted = false;
    };
  }, [product, fetchProductReviews]);

  const isSaved = wishlist.includes(product.id);
  const outOfStock = product.stock <= 0;
  const savings =
    product.originalPrice && product.originalPrice > product.price
      ? product.originalPrice - product.price
      : 0;

  const relatedProducts = useMemo(() => {
    const others = products.filter((p) => p.id !== product.id);
    const sameCat = others.filter((p) => p.category === product.category);
    const rest = others.filter((p) => p.category !== product.category);
    return [...sameCat, ...rest].slice(0, 4);
  }, [products, product]);

  const handleAddToCart = () => {
    if (outOfStock) return;
    addToCart(product, selectedColor, selectedSize, quantity);
  };

  const handleBuyNow = () => {
    if (outOfStock) return;
    addToCart(product, selectedColor, selectedSize, quantity);
    onNavigate('checkout');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || newComment.trim().length < 3) {
      showToast('Please write at least a brief comment.', 'error');
      return;
    }
    setSubmittingReview(true);
    try {
      const created = await submitProductReview(product.id, newRating, newComment);
      setReviews((prev) => [created, ...prev]);
      setNewComment('');
      setNewRating(5);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to post review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const ratingBars = [
    { label: '5 Star', pct: 85 },
    { label: '4 Star', pct: 12 },
    { label: '3 Star', pct: 2 },
    { label: '2 Star', pct: 1 },
    { label: '1 Star', pct: 0 },
  ];

  return (
    <main className="max-w-7xl w-full mx-auto px-6 pb-20">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="py-4 flex items-center gap-1.5 text-xs text-on-surface-variant">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="hover:text-primary transition-colors"
        >
          Home
        </button>
        <ChevronRight size={13} />
        <button
          type="button"
          onClick={() => onNavigate('shop', { category: product.category })}
          className="hover:text-primary transition-colors"
        >
          {product.category}
        </button>
        <ChevronRight size={13} />
        <span className="text-primary font-medium truncate">{product.title}</span>
      </nav>

      {/* Main 12-Col Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Image Gallery (7 cols) */}
        <div className="lg:col-span-7 flex flex-col-reverse md:flex-row gap-4 lg:sticky lg:top-24">
          {/* Thumbnails */}
          <div className="flex md:flex-col gap-2.5 overflow-x-auto md:overflow-y-auto no-scrollbar">
            {gallery.map((imgUrl, idx) => (
              <button
                key={`${imgUrl}-${idx}`}
                type="button"
                onClick={() => setSelectedImageIdx(idx)}
                aria-label={`View image ${idx + 1} of ${product.title}`}
                className={`shrink-0 w-18 h-22 sm:w-20 sm:h-24 rounded overflow-hidden border-2 transition-all ${
                  selectedImageIdx === idx
                    ? 'border-primary'
                    : 'border-transparent hover:border-outline/50'
                }`}
              >
                <SafeImage
                  src={imgUrl}
                  fallbackSrc={product.fallbackImage}
                  alt={`${product.title} view ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>

          {/* Large Main Image */}
          <div className="flex-1 relative rounded-lg overflow-hidden bg-surface-container aspect-[3/4]">
            <SafeImage
              src={gallery[selectedImageIdx] || product.imageUrl}
              fallbackSrc={product.fallbackImage}
              alt={product.title}
              className="w-full h-full object-cover"
              loading="eager"
            />
            {product.badge && (
              <span className="absolute top-4 left-4 bg-primary text-on-primary text-xs font-medium tracking-wide px-3 py-1 rounded-sm">
                {product.badge}
              </span>
            )}
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="Zoom image"
              className="absolute bottom-4 right-4 bg-surface/85 backdrop-blur-sm p-2.5 rounded-full text-on-surface hover:bg-surface transition-colors shadow-sm"
            >
              <ZoomIn size={18} />
            </button>
          </div>
        </div>

        {/* Right: Contiguous Purchase Module (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6 lg:sticky lg:top-24">
          <div>
            <div className="flex items-start justify-between gap-3">
              <h1 className="font-serif text-3xl sm:text-4xl font-medium text-on-background leading-tight">
                {product.title}
              </h1>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
                className={`p-2.5 rounded-full border transition-colors shrink-0 ${
                  isSaved
                    ? 'bg-primary text-on-primary border-primary'
                    : 'border-outline/30 text-on-surface hover:border-primary'
                }`}
              >
                <Heart size={18} className={isSaved ? 'fill-current' : ''} />
              </button>
            </div>

            <div className="mt-2.5 flex items-center gap-3">
              <StarRating
                rating={product.rating}
                size={14}
                reviewCount={product.reviewCount + Math.max(0, reviews.length - DEFAULT_REVIEWS.length)}
              />
            </div>

            <div className="flex items-baseline gap-3 mt-4 tabular-nums">
              <span className="font-serif text-2xl sm:text-3xl font-bold text-on-background">
                {formatPrice(product.price, currency)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-base text-outline line-through">
                  {formatPrice(product.originalPrice, currency)}
                </span>
              )}
              {savings > 0 && (
                <span className="text-xs text-secondary font-medium">
                  Save {formatPrice(savings, currency)}
                </span>
              )}
            </div>

            <p className="text-xs text-on-surface-variant mt-2 tabular-nums">
              SKU: {product.sku} ·{' '}
              <span className={outOfStock ? 'text-error font-medium' : product.stock <= 5 ? 'text-secondary font-medium' : ''}>
                {outOfStock
                  ? 'Currently out of stock'
                  : product.stock <= 5
                  ? `Only ${product.stock} left in stock`
                  : `In stock (${product.stock} available)`}
              </span>
            </p>
          </div>

          <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
            {product.description}
          </p>

          {/* Color Swatches */}
          {product.colors.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-on-background mb-2.5">
                Color: <span className="font-semibold text-primary">{selectedColor}</span>
              </label>
              <div className="flex items-center gap-3">
                {product.colors.map((swatch) => {
                  const active = selectedColor === swatch.name;
                  return (
                    <button
                      key={swatch.name}
                      type="button"
                      onClick={() => setSelectedColor(swatch.name)}
                      aria-label={`Select color ${swatch.name}`}
                      title={swatch.name}
                      className={`w-9 h-9 rounded-full border transition-all ${
                        active
                          ? 'ring-2 ring-primary ring-offset-2 ring-offset-background border-primary'
                          : 'border-outline/40 hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Selection */}
          {product.sizes.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-on-background mb-2.5">
                Size: <span className="font-semibold text-primary">{selectedSize}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 rounded text-xs font-medium border transition-colors ${
                      selectedSize === size
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface border-outline/30 text-on-surface hover:border-primary'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity Stepper */}
          <div>
            <label className="block text-sm font-medium text-on-background mb-2">Quantity</label>
            <div className="inline-flex items-center border border-outline/30 rounded bg-surface-container-low">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="p-3 text-on-surface hover:text-primary transition-colors"
              >
                <Minus size={14} />
              </button>
              <span className="px-5 text-sm font-semibold text-on-background tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                aria-label="Increase quantity"
                className="p-3 text-on-surface hover:text-primary transition-colors"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={outOfStock}
              className="flex-1 bg-primary text-on-primary py-3.5 px-6 rounded text-sm font-semibold tracking-wide hover:opacity-90 disabled:opacity-40 transition-opacity flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <ShoppingBag size={17} />
              <span>{outOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={outOfStock}
              className="flex-1 border border-primary text-primary py-3.5 px-6 rounded text-sm font-semibold tracking-wide hover:bg-primary/5 disabled:opacity-40 transition-colors whitespace-nowrap"
            >
              Buy Now
            </button>
          </div>

          {/* Guarantees */}
          <div className="grid grid-cols-3 gap-2.5 pt-4 border-t border-outline/20">
            <div className="flex flex-col items-center text-center p-3 bg-surface-container-low rounded">
              <Truck size={18} strokeWidth={1.6} className="text-primary mb-1" />
              <span className="text-[11px] font-medium text-on-surface">Free Shipping</span>
            </div>
            <div className="flex flex-col items-center text-center p-3 bg-surface-container-low rounded">
              <RefreshCw size={18} strokeWidth={1.6} className="text-primary mb-1" />
              <span className="text-[11px] font-medium text-on-surface">Easy Returns</span>
            </div>
            <div className="flex flex-col items-center text-center p-3 bg-surface-container-low rounded">
              <ShieldCheck size={18} strokeWidth={1.6} className="text-primary mb-1" />
              <span className="text-[11px] font-medium text-on-surface">100% Secure</span>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Tabbed Section */}
      <section className="mt-16 pt-10 border-t border-outline/20">
        <div className="flex justify-center border-b border-outline/20 gap-6 sm:gap-12 mb-8 overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'description', label: 'Description' },
              {
                id: 'reviews',
                label: `Customer Reviews (${(
                  product.reviewCount + Math.max(0, reviews.length - DEFAULT_REVIEWS.length)
                ).toLocaleString()})`,
              },
              { id: 'shipping', label: 'Shipping & Returns' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3.5 font-serif text-base sm:text-lg font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeTab === tab.id
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-on-surface-variant hover:text-primary border-b-2 border-transparent'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab: Description */}
        {activeTab === 'description' && (
          <div className="max-w-4xl mx-auto space-y-6 text-sm sm:text-base text-on-surface-variant leading-relaxed">
            <h2 className="font-serif text-2xl font-medium text-on-background">
              Exquisite Craftsmanship &amp; Unmatched Comfort
            </h2>
            <p>
              Our {product.title} is meticulously crafted for the modern modest woman who refuses to
              compromise on elegance or comfort. Each piece is finished with precision micro-hemming
              and tested for breathability, natural grip, and fluid movement throughout the day.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 bg-surface-container-low rounded-lg">
                <h3 className="font-serif text-lg font-medium text-on-background mb-2.5">
                  Key Features
                </h3>
                <ul className="list-disc list-inside space-y-1.5 text-sm">
                  <li>Ultra-lightweight and breathable weave</li>
                  <li>Natural slip-resistant drape &amp; structure</li>
                  <li>Opaque coverage for effortless styling</li>
                  <li>Dimensions: 180cm × 70cm approx. (standard drapes)</li>
                </ul>
              </div>
              <div className="p-6 bg-surface-container-low rounded-lg">
                <h3 className="font-serif text-lg font-medium text-on-background mb-2.5">
                  Fabric &amp; Care
                </h3>
                <ul className="list-disc list-inside space-y-1.5 text-sm">
                  <li>Signature boutique-grade luxury textile</li>
                  <li>Hand wash in cold water recommended</li>
                  <li>Line dry in shade; low steam or iron if needed</li>
                  <li>Store on a padded hanger or softly rolled</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Customer Reviews */}
        {activeTab === 'reviews' && (
          <div className="max-w-5xl mx-auto space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 sm:p-8 bg-surface-container-low rounded-lg">
              <div className="lg:col-span-4 flex flex-col items-center justify-center text-center border-b lg:border-b-0 lg:border-r border-outline/20 pb-6 lg:pb-0 lg:pr-6">
                <span className="font-serif text-5xl font-bold text-on-background tabular-nums">
                  {product.rating.toFixed(1)}
                </span>
                <div className="my-2">
                  <StarRating rating={product.rating} size={18} showValue={false} />
                </div>
                <span className="text-xs text-outline tabular-nums">
                  Based on {product.reviewCount.toLocaleString()} verified reviews
                </span>
              </div>
              <div className="lg:col-span-8 space-y-2.5">
                {ratingBars.map((bar) => (
                  <div key={bar.label} className="flex items-center gap-4 text-xs tabular-nums">
                    <span className="w-12 text-on-surface-variant">{bar.label}</span>
                    <div className="flex-1 h-2 bg-surface-container-highest rounded-full overflow-hidden">
                      <div className="bg-primary h-full" style={{ width: `${bar.pct}%` }} />
                    </div>
                    <span className="w-9 text-right text-outline">{bar.pct}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="p-6 bg-surface-container-low rounded-lg space-y-3"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h3 className="font-sans text-sm font-semibold text-on-background">
                        {rev.authorName}
                      </h3>
                      <div className="mt-1">
                        <StarRating rating={rev.rating} size={12} showValue={false} />
                      </div>
                    </div>
                    <span className="text-xs text-outline">{rev.createdAtLabel || 'Recently'}</span>
                  </div>
                  <p className="text-sm text-on-surface-variant leading-relaxed">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                  {rev.verifiedBuyer && (
                    <div className="text-xs text-secondary font-medium flex items-center gap-1.5">
                      <CheckCircle2 size={13} />
                      <span>Verified Buyer</span>
                    </div>
                  )}
                </article>
              ))}
            </div>

            {/* Write a Review form */}
            <div className="p-6 bg-surface-container-low border border-outline/15 rounded-lg">
              <h3 className="font-serif text-lg font-medium text-primary mb-3">Write a Review</h3>
              {user ? (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-on-surface-variant mr-1">Your rating:</span>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="p-0.5"
                      >
                        <Star
                          size={18}
                          className={
                            star <= newRating
                              ? 'fill-secondary text-secondary'
                              : 'text-outline-variant'
                          }
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={3}
                    maxLength={1000}
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Share your experience with the fabric drape, opacity, and styling..."
                    className="w-full bg-surface border border-outline/30 rounded px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="bg-primary text-on-primary px-5 py-2.5 rounded text-xs font-medium hover:opacity-90 disabled:opacity-50"
                  >
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-on-surface-variant">
                  <span>Sign in with your Google account to share a customer review.</span>
                  <button
                    type="button"
                    onClick={signInWithGoogle}
                    className="bg-primary text-on-primary px-4 py-2 rounded text-xs font-medium self-start sm:self-auto"
                  >
                    Sign in with Google
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab: Shipping & Returns */}
        {activeTab === 'shipping' && (
          <div className="max-w-4xl mx-auto space-y-5 text-on-surface-variant">
            <h2 className="font-serif text-2xl font-medium text-on-background">
              Delivery &amp; Return Policies
            </h2>
            <div className="p-6 bg-surface-container-low rounded-lg space-y-2">
              <h3 className="font-serif text-lg font-medium text-on-background flex items-center gap-2">
                <Truck size={18} className="text-primary" />
                <span>Shipping Information</span>
              </h3>
              <p className="text-sm leading-relaxed">
                We offer complimentary standard shipping on all orders over{' '}
                {formatPrice(FREE_SHIPPING_THRESHOLD_INR, currency)}. Standard delivery typically
                takes 3–5 business days. Express shipping is available across India, UAE, UK, and
                North America.
              </p>
            </div>
            <div className="p-6 bg-surface-container-low rounded-lg space-y-2">
              <h3 className="font-serif text-lg font-medium text-on-background flex items-center gap-2">
                <RefreshCw size={18} className="text-primary" />
                <span>Hassle-Free Returns</span>
              </h3>
              <p className="text-sm leading-relaxed">
                If you are not completely delighted with your purchase, return unworn, unwashed
                items in their original boutique packaging within 14 days of delivery for a full
                refund or size/color exchange.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Related Products */}
      <section className="mt-20">
        <div className="text-center mb-10">
          <h2 className="font-serif text-3xl font-medium text-on-background mb-1.5">
            You May Also Like
          </h2>
          <p className="text-sm sm:text-base text-on-surface-variant">
            Complete your modest wardrobe with our curated matching pieces
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {relatedProducts.map((item) => (
            <ProductCard key={item.id} product={item} onSelect={onSelectProduct} compact />
          ))}
        </div>
      </section>

      {/* Image Zoom Lightbox */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-primary/85 flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close zoom preview"
            className="absolute top-5 right-5 bg-surface text-primary p-2 rounded-full"
          >
            <X size={20} />
          </button>
          <SafeImage
            src={gallery[selectedImageIdx] || product.imageUrl}
            fallbackSrc={product.fallbackImage}
            alt={product.title}
            className="max-h-[90vh] max-w-[92vw] object-contain rounded"
          />
        </div>
      )}
    </main>
  );
};
