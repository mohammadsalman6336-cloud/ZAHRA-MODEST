export type CurrencyCode = 'INR' | 'USD' | 'AED' | 'EUR' | 'GBP';

export type ProductCategory =
  | 'Hijabs'
  | 'Niqabs'
  | 'Stoles'
  | 'Accessories'
  | 'Abayas'
  | 'Kaftans'
  | 'Co-ords';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Hijabs',
  'Niqabs',
  'Stoles',
  'Accessories',
  'Abayas',
  'Kaftans',
  'Co-ords',
];

export type OrderStatus =
  | 'Pending'
  | 'Processing'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export const ORDER_STATUS_STEPS: OrderStatus[] = [
  'Pending',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod';

export type AppRoute =
  | 'home'
  | 'shop'
  | 'categories'
  | 'product'
  | 'checkout'
  | 'confirmation'
  | 'account'
  | 'about'
  | 'contact'
  | 'admin-dashboard'
  | 'admin-products'
  | 'admin-orders'
  | 'admin-customers'
  | 'admin-banners';

export type AccountTab =
  | 'profile'
  | 'orders'
  | 'tracking'
  | 'wishlist'
  | 'addresses'
  | 'settings';

export interface ColorSwatch {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  title: string;
  sku: string;
  category: ProductCategory;
  subtitle?: string;
  description: string;
  price: number; // Base INR
  originalPrice?: number | null; // Base INR
  stock: number;
  rating: number;
  reviewCount: number;
  colors: ColorSwatch[];
  sizes: string[];
  imageUrl: string;
  fallbackImage?: string;
  gallery?: string[];
  badge?: string | null;
  featured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProductReview {
  id: string;
  productId: string;
  userId: string;
  authorName: string;
  rating: number;
  comment: string;
  verifiedBuyer: boolean;
  createdAtLabel?: string;
  createdAt?: unknown;
}

export interface CartItem {
  productId: string;
  title: string;
  price: number;
  imageUrl: string;
  fallbackImage?: string;
  color: string;
  size: string;
  quantity: number;
}

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone?: string;
  preferredCurrency: CurrencyCode;
  defaultAddress?: string;
  notifyOrders: boolean;
  notifyPromos: boolean;
  wishlist: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Address {
  id: string;
  userId: string;
  label: string;
  fullName: string;
  line1: string;
  city: string;
  state?: string;
  postalCode?: string;
  country: string;
  phone: string;
  isDefault: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  color: string;
  size: string;
  imageUrl: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  shippingAddress: string;
  shippingPhone: string;
  paymentMethod: PaymentMethod;
  paymentDetail?: string;
  promoCode?: string | null;
  discount: number;
  subtotal: number;
  shippingFee: number;
  gst: number;
  total: number;
  status: OrderStatus;
  courier: string;
  waybill: string;
  estimatedDelivery: string;
  createdAtLabel?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Banner {
  id: string;
  slot: 'hero' | 'new_arrivals' | 'editorial';
  kicker?: string;
  headline: string;
  subheadline: string;
  ctaLabel: string;
  imageUrl: string;
  active: boolean;
  updatedAt?: unknown;
}

// Validation constants synchronized verbatim with firebase-blueprint.json
export const VALIDATION_LIMITS = {
  titleMax: 140,
  skuMax: 40,
  skuPattern: /^[A-Za-z0-9_-]+$/,
  subtitleMax: 120,
  descriptionMax: 2000,
  imageUrlMax: 1200,
  badgeMax: 40,
  fullNameMax: 100,
  emailMax: 160,
  phoneMax: 32,
  addressMax: 400,
  line1Max: 240,
  commentMax: 1000,
  messageMax: 2000,
  wishlistMax: 50,
  colorsMax: 8,
  sizesMax: 6,
  orderItemsMax: 25,
} as const;
