import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  INITIAL_BANNERS,
  INITIAL_PRODUCTS,
  LOCAL_ASSETS,
} from '../data/catalog';
import {
  Address,
  Banner,
  CartItem,
  CurrencyCode,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductReview,
  UserProfile,
  VALIDATION_LIMITS,
} from '../types';

export interface ToastMessage {
  id: string;
  text: string;
  tone?: 'neutral' | 'success' | 'error';
}

interface PlaceOrderInput {
  customerName: string;
  customerEmail: string;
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
}

interface StoreContextValue {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  profile: UserProfile | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;

  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;

  products: Product[];
  catalogSeeded: boolean;
  loadingProducts: boolean;
  refreshProducts: () => Promise<void>;
  seedCatalog: () => Promise<void>;
  saveProduct: (product: Omit<Product, 'id'>, existingId?: string) => Promise<void>;
  adjustStock: (productId: string, delta: number) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;

  banners: Banner[];
  saveBanner: (banner: Banner) => Promise<void>;

  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, color: string, size: string, quantity?: number) => void;
  updateCartQty: (productId: string, color: string, size: string, delta: number) => void;
  removeFromCart: (productId: string, color: string, size: string) => void;
  clearCart: () => void;

  wishlist: string[];
  toggleWishlist: (productId: string) => Promise<void>;

  addresses: Address[];
  addAddress: (addr: Omit<Address, 'id' | 'userId'>) => Promise<Address>;
  updateAddress: (id: string, addr: Partial<Omit<Address, 'id' | 'userId'>>) => Promise<void>;
  deleteAddress: (id: string) => Promise<void>;
  setDefaultAddress: (id: string) => Promise<void>;

  updateProfileInfo: (patch: {
    fullName: string;
    phone: string;
    preferredCurrency: CurrencyCode;
    defaultAddress: string;
  }) => Promise<void>;
  updateNotificationPrefs: (notifyOrders: boolean, notifyPromos: boolean) => Promise<void>;

  orders: Order[];
  allOrders: Order[];
  allCustomers: UserProfile[];
  lastPlacedOrder: Order | null;
  placeOrder: (input: PlaceOrderInput) => Promise<Order>;
  updateOrderFulfillment: (
    orderId: string,
    patch: { status: OrderStatus; courier: string; waybill: string; estimatedDelivery: string }
  ) => Promise<void>;
  cancelOwnOrder: (orderId: string) => Promise<void>;
  refreshOrders: () => Promise<void>;

  fetchProductReviews: (productId: string) => Promise<ProductReview[]>;
  submitProductReview: (productId: string, rating: number, comment: string) => Promise<ProductReview>;
  submitInquiry: (name: string, email: string, subject: string, message: string) => Promise<void>;

  toast: ToastMessage | null;
  showToast: (text: string, tone?: 'neutral' | 'success' | 'error') => void;
  dismissToast: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = 'zehra_modest_cart_v1';
const CURRENCY_STORAGE_KEY = 'zehra_modest_currency_v1';
const WISHLIST_STORAGE_KEY = 'zehra_modest_wishlist_v1';
const SESSION_ORDERS_KEY = 'zehra_modest_guest_orders_v1';

function formatTimestampLabel(ts: unknown): string {
  if (ts instanceof Timestamp) {
    return ts.toDate().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }
  return new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    try {
      const saved = localStorage.getItem(CURRENCY_STORAGE_KEY) as CurrencyCode | null;
      if (saved && ['INR', 'USD', 'AED', 'EUR', 'GBP'].includes(saved)) return saved;
    } catch {
      // ignore storage errors
    }
    return 'INR';
  });

  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [catalogSeeded, setCatalogSeeded] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(true);

  const [banners, setBanners] = useState<Banner[]>(INITIAL_BANNERS);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [guestWishlist, setGuestWishlist] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const raw = localStorage.getItem(SESSION_ORDERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [allCustomers, setAllCustomers] = useState<UserProfile[]>([]);
  const [lastPlacedOrder, setLastPlacedOrder] = useState<Order | null>(null);

  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string, tone: 'neutral' | 'success' | 'error' = 'neutral') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(guestWishlist));
    } catch {
      // ignore
    }
  }, [guestWishlist]);

  const setCurrency = useCallback((c: CurrencyCode) => {
    setCurrencyState(c);
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, c);
    } catch {
      // ignore
    }
  }, []);

  // Load public catalog & banners once via getDocs (bounded by limit)
  const refreshProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const snap = await getDocs(query(collection(db, 'products'), limit(50)));
      if (!snap.empty) {
        const loaded: Product[] = snap.docs.map((d) => {
          const data = d.data() as Omit<Product, 'id'>;
          return {
            ...data,
            id: d.id,
            fallbackImage:
              INITIAL_PRODUCTS.find((p) => p.id === d.id)?.fallbackImage ||
              LOCAL_ASSETS.taupeHijab,
          };
        });
        setProducts(loaded);
        setCatalogSeeded(true);
      } else {
        setProducts(INITIAL_PRODUCTS);
        setCatalogSeeded(false);
      }
    } catch (err) {
      // Keep bundled catalog visible if rules/offline fail silently during boot
      console.warn('Could not load remote products, using bundled catalog:', err);
      setProducts(INITIAL_PRODUCTS);
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  const refreshBanners = useCallback(async () => {
    try {
      const snap = await getDocs(query(collection(db, 'banners'), limit(10)));
      if (!snap.empty) {
        const loaded = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Banner, 'id'>) }));
        const merged = INITIAL_BANNERS.map(
          (def) => loaded.find((b) => b.slot === def.slot) || def
        );
        setBanners(merged);
      }
    } catch (err) {
      console.warn('Could not load remote banners:', err);
    }
  }, []);

  useEffect(() => {
    refreshProducts();
    refreshBanners();
  }, [refreshProducts, refreshBanners]);

  const loadUserData = useCallback(async (firebaseUser: User, adminFlag: boolean) => {
    const uid = firebaseUser.uid;
    // 1. Profile
    const userRef = doc(db, 'users', uid);
    try {
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        const data = userSnap.data() as UserProfile;
        setProfile(data);
        if (data.preferredCurrency) {
          setCurrencyState(data.preferredCurrency);
        }
      } else if (firebaseUser.emailVerified && firebaseUser.email) {
        const newProfile: Omit<UserProfile, 'createdAt' | 'updatedAt'> = {
          uid,
          fullName: (firebaseUser.displayName || 'Valued Guest').slice(0, VALIDATION_LIMITS.fullNameMax),
          email: firebaseUser.email.slice(0, VALIDATION_LIMITS.emailMax),
          phone: '',
          preferredCurrency: 'INR',
          defaultAddress: '',
          notifyOrders: true,
          notifyPromos: true,
          wishlist: guestWishlist.slice(0, VALIDATION_LIMITS.wishlistMax),
        };
        await setDoc(userRef, {
          ...newProfile,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setProfile(newProfile);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `users/${uid}`);
    }

    // 2. Saved addresses
    try {
      const addrSnap = await getDocs(
        query(collection(db, 'users', uid, 'addresses'), where('userId', '==', uid), limit(20))
      );
      setAddresses(
        addrSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Address, 'id'>) }))
      );
    } catch (err) {
      console.warn('Could not load addresses:', err);
    }

    // 3. User's orders
    try {
      const ordSnap = await getDocs(
        query(collection(db, 'orders'), where('userId', '==', uid), limit(50))
      );
      const userOrders: Order[] = ordSnap.docs
        .map((d) => {
          const data = d.data() as Omit<Order, 'id'>;
          return {
            ...data,
            id: d.id,
            createdAtLabel: formatTimestampLabel(data.createdAt),
          };
        })
        .sort((a, b) => {
          const ta = a.createdAt instanceof Timestamp ? a.createdAt.toMillis() : 0;
          const tb = b.createdAt instanceof Timestamp ? b.createdAt.toMillis() : 0;
          return tb - ta;
        });
      setOrders(userOrders);
    } catch (err) {
      console.warn('Could not load user orders:', err);
    }

    // 4. Admin lists
    if (adminFlag) {
      try {
        const allOrdSnap = await getDocs(query(collection(db, 'orders'), limit(100)));
        const loadedAll: Order[] = allOrdSnap.docs
          .map((d) => {
            const data = d.data() as Omit<Order, 'id'>;
            return {
              ...data,
              id: d.id,
              createdAtLabel: formatTimestampLabel(data.createdAt),
            };
          })
          .sort((a, b) => {
            const ta = a.createdAt instanceof Timestamp ? a.createdAt.toMillis() : 0;
            const tb = b.createdAt instanceof Timestamp ? b.createdAt.toMillis() : 0;
            return tb - ta;
          });
        setAllOrders(loadedAll);

        const custSnap = await getDocs(query(collection(db, 'users'), limit(100)));
        setAllCustomers(custSnap.docs.map((d) => d.data() as UserProfile));
      } catch (err) {
        console.warn('Could not load admin datasets:', err);
      }
    } else {
      setAllOrders([]);
      setAllCustomers([]);
    }
  }, [guestWishlist]);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        let adminFlag =
          Boolean(firebaseUser.emailVerified) &&
          firebaseUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
        if (!adminFlag && firebaseUser.emailVerified) {
          try {
            const adminDoc = await getDoc(doc(db, 'admins', firebaseUser.uid));
            if (adminDoc.exists()) adminFlag = true;
          } catch {
            // not admin
          }
        }
        setIsAdmin(adminFlag);
        try {
          await loadUserData(firebaseUser, adminFlag);
        } catch (err) {
          console.error('Error hydrating user data:', err);
        }
      } else {
        setIsAdmin(false);
        setProfile(null);
        setAddresses([]);
        setAllOrders([]);
        setAllCustomers([]);
      }
      setAuthReady(true);
    });
    return unsub;
  }, [loadUserData]);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in to ZEHRA MODEST', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled';
      if (!msg.includes('popup-closed-by-user')) {
        showToast('Could not sign in with Google. Please try again.', 'error');
      }
    }
  }, [showToast]);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    showToast('Signed out gracefully');
  }, [showToast]);

  // Explicit admin-only seeding (<= 10 docs)
  const seedCatalog = useCallback(async () => {
    if (!user || !isAdmin) {
      showToast('Admin authentication required to seed catalog.', 'error');
      return;
    }
    try {
      const batch = writeBatch(db);
      for (const item of INITIAL_PRODUCTS.slice(0, 10)) {
        const ref = doc(db, 'products', item.id);
        batch.set(ref, {
          title: item.title.slice(0, VALIDATION_LIMITS.titleMax),
          sku: item.sku.slice(0, VALIDATION_LIMITS.skuMax),
          category: item.category,
          subtitle: (item.subtitle || '').slice(0, VALIDATION_LIMITS.subtitleMax),
          description: item.description.slice(0, VALIDATION_LIMITS.descriptionMax),
          price: item.price,
          originalPrice: item.originalPrice ?? null,
          stock: item.stock,
          rating: item.rating,
          reviewCount: item.reviewCount,
          colors: item.colors.slice(0, VALIDATION_LIMITS.colorsMax),
          sizes: item.sizes.slice(0, VALIDATION_LIMITS.sizesMax),
          imageUrl: item.imageUrl.slice(0, VALIDATION_LIMITS.imageUrlMax),
          gallery: (item.gallery || [item.imageUrl]).slice(0, 6),
          badge: item.badge ?? null,
          featured: item.featured,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const b of INITIAL_BANNERS) {
        batch.set(doc(db, 'banners', b.id), {
          slot: b.slot,
          kicker: b.kicker || '',
          headline: b.headline,
          subheadline: b.subheadline,
          ctaLabel: b.ctaLabel,
          imageUrl: b.imageUrl,
          active: b.active,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      await refreshProducts();
      await refreshBanners();
      showToast('Boutique catalog published to Firestore.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'products');
    }
  }, [user, isAdmin, refreshProducts, refreshBanners, showToast]);

  const saveProduct = useCallback(
    async (input: Omit<Product, 'id'>, existingId?: string) => {
      if (!user || !isAdmin) {
        showToast('Sign in as Admin to modify products.', 'error');
        return;
      }
      const cleanSku = input.sku.replace(/[^A-Za-z0-9_-]/g, '-').slice(0, VALIDATION_LIMITS.skuMax) || 'SKU-NEW';
      const id = existingId || makeSafeId('prod');
      const ref = doc(db, 'products', id);
      const basePayload = {
        title: input.title.trim().slice(0, VALIDATION_LIMITS.titleMax),
        sku: cleanSku,
        category: input.category,
        subtitle: (input.subtitle || '').trim().slice(0, VALIDATION_LIMITS.subtitleMax),
        description: input.description.trim().slice(0, VALIDATION_LIMITS.descriptionMax),
        price: Math.max(0, Number(input.price) || 0),
        originalPrice:
          input.originalPrice !== null && input.originalPrice !== undefined && Number(input.originalPrice) > 0
            ? Number(input.originalPrice)
            : null,
        stock: Math.max(0, Math.round(Number(input.stock) || 0)),
        rating: Math.min(5, Math.max(0, Number(input.rating) || 4.8)),
        reviewCount: Math.max(0, Math.round(Number(input.reviewCount) || 0)),
        colors: input.colors.slice(0, VALIDATION_LIMITS.colorsMax),
        sizes: input.sizes.slice(0, VALIDATION_LIMITS.sizesMax),
        imageUrl: input.imageUrl.trim().slice(0, VALIDATION_LIMITS.imageUrlMax),
        gallery: (input.gallery && input.gallery.length > 0 ? input.gallery : [input.imageUrl]).slice(0, 6),
        badge: input.badge ? input.badge.trim().slice(0, VALIDATION_LIMITS.badgeMax) : null,
        featured: Boolean(input.featured),
        updatedAt: serverTimestamp(),
      };

      try {
        if (existingId && catalogSeeded) {
          const snap = await getDoc(ref);
          if (snap.exists()) {
            await updateDoc(ref, basePayload);
          } else {
            await setDoc(ref, { ...basePayload, createdAt: serverTimestamp() });
          }
        } else {
          await setDoc(ref, { ...basePayload, createdAt: serverTimestamp() });
        }
        await refreshProducts();
        showToast(existingId ? 'Product updated.' : 'Product added to catalog.', 'success');
      } catch (err) {
        handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, `products/${id}`);
      }
    },
    [user, isAdmin, catalogSeeded, refreshProducts, showToast]
  );

  const adjustStock = useCallback(
    async (productId: string, delta: number) => {
      const target = products.find((p) => p.id === productId);
      if (!target) return;
      const nextStock = Math.max(0, target.stock + delta);
      if (!user || !isAdmin) {
        showToast('Admin access required to adjust stock.', 'error');
        return;
      }
      if (!catalogSeeded) {
        setProducts((prev) =>
          prev.map((p) => (p.id === productId ? { ...p, stock: nextStock } : p))
        );
        showToast(`Stock updated locally (${nextStock}). Publish catalog to sync.`, 'neutral');
        return;
      }
      try {
        await updateDoc(doc(db, 'products', productId), {
          stock: nextStock,
          updatedAt: serverTimestamp(),
        });
        setProducts((prev) =>
          prev.map((p) => (p.id === productId ? { ...p, stock: nextStock } : p))
        );
        showToast(`Stock set to ${nextStock} units.`, 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `products/${productId}`);
      }
    },
    [products, user, isAdmin, catalogSeeded, showToast]
  );

  const deleteProduct = useCallback(
    async (productId: string) => {
      if (!user || !isAdmin) {
        showToast('Admin access required to delete products.', 'error');
        return;
      }
      if (!catalogSeeded) {
        setProducts((prev) => prev.filter((p) => p.id !== productId));
        showToast('Removed from preview catalog.');
        return;
      }
      try {
        await deleteDoc(doc(db, 'products', productId));
        setProducts((prev) => prev.filter((p) => p.id !== productId));
        showToast('Product removed from catalog.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `products/${productId}`);
      }
    },
    [user, isAdmin, catalogSeeded, showToast]
  );

  const saveBanner = useCallback(
    async (banner: Banner) => {
      if (!user || !isAdmin) {
        showToast('Admin access required to update banners.', 'error');
        return;
      }
      try {
        await setDoc(doc(db, 'banners', banner.id), {
          slot: banner.slot,
          kicker: (banner.kicker || '').slice(0, 80),
          headline: banner.headline.slice(0, 140),
          subheadline: banner.subheadline.slice(0, 300),
          ctaLabel: banner.ctaLabel.slice(0, 50),
          imageUrl: banner.imageUrl.slice(0, 1200),
          active: banner.active,
          updatedAt: serverTimestamp(),
        });
        await refreshBanners();
        showToast('Banner updated.', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `banners/${banner.id}`);
      }
    },
    [user, isAdmin, refreshBanners, showToast]
  );

  // Cart operations
  const addToCart = useCallback(
    (product: Product, color: string, size: string, quantity = 1) => {
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === product.id && i.color === color && i.size === size
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
          return next;
        }
        return [
          ...prev,
          {
            productId: product.id,
            title: product.title,
            price: product.price,
            imageUrl: product.imageUrl,
            fallbackImage: product.fallbackImage,
            color,
            size,
            quantity,
          },
        ];
      });
      showToast(`Added ${product.title} to your bag`, 'success');
    },
    [showToast]
  );

  const updateCartQty = useCallback(
    (productId: string, color: string, size: string, delta: number) => {
      setCart((prev) =>
        prev
          .map((i) =>
            i.productId === productId && i.color === color && i.size === size
              ? { ...i, quantity: i.quantity + delta }
              : i
          )
          .filter((i) => i.quantity > 0)
      );
    },
    []
  );

  const removeFromCart = useCallback((productId: string, color: string, size: string) => {
    setCart((prev) =>
      prev.filter((i) => !(i.productId === productId && i.color === color && i.size === size))
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [cart]
  );

  // Wishlist
  const wishlist = profile ? profile.wishlist : guestWishlist;

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const exists = wishlist.includes(productId);
      const next = exists
        ? wishlist.filter((id) => id !== productId)
        : [productId, ...wishlist].slice(0, VALIDATION_LIMITS.wishlistMax);

      if (user && profile) {
        setProfile({ ...profile, wishlist: next });
        try {
          await updateDoc(doc(db, 'users', user.uid), {
            wishlist: next,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
        }
      } else {
        setGuestWishlist(next);
      }
      showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
    },
    [wishlist, user, profile, showToast]
  );

  // Addresses
  const addAddress = useCallback(
    async (addr: Omit<Address, 'id' | 'userId'>): Promise<Address> => {
      if (!user) {
        const localAddr: Address = {
          ...addr,
          id: makeSafeId('addr'),
          userId: 'guest',
        };
        setAddresses((prev) => {
          const base = addr.isDefault ? prev.map((a) => ({ ...a, isDefault: false })) : prev;
          return [localAddr, ...base];
        });
        showToast('Address added for this checkout.');
        return localAddr;
      }
      const id = makeSafeId('addr');
      const ref = doc(db, 'users', user.uid, 'addresses', id);
      const payload = {
        userId: user.uid,
        label: addr.label.trim().slice(0, 60),
        fullName: addr.fullName.trim().slice(0, VALIDATION_LIMITS.fullNameMax),
        line1: addr.line1.trim().slice(0, VALIDATION_LIMITS.line1Max),
        city: addr.city.trim().slice(0, 80),
        state: (addr.state || '').trim().slice(0, 80),
        postalCode: (addr.postalCode || '').trim().slice(0, 24),
        country: addr.country.trim().slice(0, 80),
        phone: addr.phone.trim().slice(0, VALIDATION_LIMITS.phoneMax),
        isDefault: Boolean(addr.isDefault || addresses.length === 0),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(ref, payload);
        const created: Address = { ...addr, id, userId: user.uid, isDefault: payload.isDefault };
        setAddresses((prev) => [created, ...prev]);
        showToast('Delivery address saved.', 'success');
        return created;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/addresses/${id}`);
      }
    },
    [user, addresses.length, showToast]
  );

  const updateAddress = useCallback(
    async (id: string, patch: Partial<Omit<Address, 'id' | 'userId'>>) => {
      if (!user) return;
      try {
        await updateDoc(doc(db, 'users', user.uid, 'addresses', id), {
          ...patch,
          updatedAt: serverTimestamp(),
        });
        setAddresses((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
        showToast('Address updated.', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/addresses/${id}`);
      }
    },
    [user, showToast]
  );

  const deleteAddress = useCallback(
    async (id: string) => {
      if (!user) {
        setAddresses((prev) => prev.filter((a) => a.id !== id));
        return;
      }
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'addresses', id));
        setAddresses((prev) => prev.filter((a) => a.id !== id));
        showToast('Address removed.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/addresses/${id}`);
      }
    },
    [user, showToast]
  );

  const setDefaultAddress = useCallback(
    async (id: string) => {
      if (!user) {
        setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
        return;
      }
      try {
        const batch = writeBatch(db);
        for (const a of addresses) {
          batch.update(doc(db, 'users', user.uid, 'addresses', a.id), {
            isDefault: a.id === id,
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
        setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
        showToast('Default delivery address updated.', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/addresses/${id}`);
      }
    },
    [user, addresses, showToast]
  );

  const updateProfileInfo = useCallback(
    async (patch: {
      fullName: string;
      phone: string;
      preferredCurrency: CurrencyCode;
      defaultAddress: string;
    }) => {
      if (!user || !profile) return;
      const sanitized = {
        fullName: patch.fullName.trim().slice(0, VALIDATION_LIMITS.fullNameMax) || profile.fullName,
        phone: patch.phone.trim().slice(0, VALIDATION_LIMITS.phoneMax),
        preferredCurrency: patch.preferredCurrency,
        defaultAddress: patch.defaultAddress.trim().slice(0, VALIDATION_LIMITS.addressMax),
      };
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          ...sanitized,
          updatedAt: serverTimestamp(),
        });
        setProfile({ ...profile, ...sanitized });
        setCurrency(sanitized.preferredCurrency);
        showToast('Profile saved.', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      }
    },
    [user, profile, setCurrency, showToast]
  );

  const updateNotificationPrefs = useCallback(
    async (notifyOrders: boolean, notifyPromos: boolean) => {
      if (!user || !profile) return;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          notifyOrders,
          notifyPromos,
          updatedAt: serverTimestamp(),
        });
        setProfile({ ...profile, notifyOrders, notifyPromos });
        showToast('Notification preferences saved.', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      }
    },
    [user, profile, showToast]
  );

  // Orders
  const refreshOrders = useCallback(async () => {
    if (!user) return;
    await loadUserData(user, isAdmin);
  }, [user, isAdmin, loadUserData]);

  const placeOrder = useCallback(
    async (input: PlaceOrderInput): Promise<Order> => {
      const orderNum = `#${Math.floor(1010 + Math.random() * 8900)}`;
      const waybill = `ZM-${Math.floor(100000000 + Math.random() * 899999999)}`;
      const estDate = new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
      const orderItems = cart.slice(0, VALIDATION_LIMITS.orderItemsMax).map((c) => ({
        productId: c.productId,
        title: c.title,
        price: c.price,
        quantity: c.quantity,
        color: c.color,
        size: c.size,
        imageUrl: c.imageUrl,
      }));

      const id = makeSafeId('ord');
      const localOrder: Order = {
        id,
        orderNumber: orderNum,
        userId: user?.uid || 'guest',
        customerName: input.customerName.trim().slice(0, VALIDATION_LIMITS.fullNameMax),
        customerEmail: input.customerEmail.trim().slice(0, VALIDATION_LIMITS.emailMax),
        items: orderItems,
        shippingAddress: input.shippingAddress.trim().slice(0, 500),
        shippingPhone: input.shippingPhone.trim().slice(0, VALIDATION_LIMITS.phoneMax),
        paymentMethod: input.paymentMethod,
        paymentDetail: (input.paymentDetail || '').slice(0, 120),
        promoCode: input.promoCode ? input.promoCode.slice(0, 40) : null,
        discount: Math.max(0, Math.round(input.discount)),
        subtotal: Math.max(0, Math.round(input.subtotal)),
        shippingFee: Math.max(0, Math.round(input.shippingFee)),
        gst: Math.max(0, Math.round(input.gst)),
        total: Math.max(0, Math.round(input.total)),
        status: 'Pending',
        courier: 'BlueDart / DHL Express',
        waybill,
        estimatedDelivery: estDate,
        createdAtLabel: formatTimestampLabel(null),
      };

      if (user && user.emailVerified) {
        try {
          await setDoc(doc(db, 'orders', id), {
            orderNumber: localOrder.orderNumber,
            userId: user.uid,
            customerName: localOrder.customerName,
            customerEmail: localOrder.customerEmail,
            items: localOrder.items,
            shippingAddress: localOrder.shippingAddress,
            shippingPhone: localOrder.shippingPhone,
            paymentMethod: localOrder.paymentMethod,
            paymentDetail: localOrder.paymentDetail,
            promoCode: localOrder.promoCode,
            discount: localOrder.discount,
            subtotal: localOrder.subtotal,
            shippingFee: localOrder.shippingFee,
            gst: localOrder.gst,
            total: localOrder.total,
            status: 'Pending',
            courier: localOrder.courier,
            waybill: localOrder.waybill,
            estimatedDelivery: localOrder.estimatedDelivery,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setOrders((prev) => [localOrder, ...prev]);
          if (isAdmin) {
            setAllOrders((prev) => [localOrder, ...prev]);
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `orders/${id}`);
        }
      } else {
        setOrders((prev) => {
          const next = [localOrder, ...prev].slice(0, 10);
          try {
            localStorage.setItem(SESSION_ORDERS_KEY, JSON.stringify(next));
          } catch {
            // ignore
          }
          return next;
        });
      }

      setLastPlacedOrder(localOrder);
      clearCart();
      showToast(`Order ${orderNum} confirmed!`, 'success');
      return localOrder;
    },
    [cart, user, isAdmin, clearCart, showToast]
  );

  const updateOrderFulfillment = useCallback(
    async (
      orderId: string,
      patch: { status: OrderStatus; courier: string; waybill: string; estimatedDelivery: string }
    ) => {
      if (!user || !isAdmin) {
        showToast('Admin access required to update order status.', 'error');
        return;
      }
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          status: patch.status,
          courier: patch.courier.slice(0, 80),
          waybill: patch.waybill.slice(0, 60),
          estimatedDelivery: patch.estimatedDelivery.slice(0, 60),
          updatedAt: serverTimestamp(),
        });
        setAllOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...patch } : o)));
        setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...patch } : o)));
        showToast(`Order status updated to ${patch.status}.`, 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
      }
    },
    [user, isAdmin, showToast]
  );

  const cancelOwnOrder = useCallback(
    async (orderId: string) => {
      if (!user) return;
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          status: 'Cancelled',
          updatedAt: serverTimestamp(),
        });
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: 'Cancelled' } : o))
        );
        setAllOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: 'Cancelled' } : o))
        );
        showToast('Order cancelled.');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
      }
    },
    [user, showToast]
  );

  // Reviews
  const fetchProductReviews = useCallback(async (productId: string): Promise<ProductReview[]> => {
    try {
      const snap = await getDocs(
        query(collection(db, 'products', productId, 'reviews'), limit(30))
      );
      return snap.docs.map((d) => {
        const data = d.data() as Omit<ProductReview, 'id'>;
        return {
          ...data,
          id: d.id,
          createdAtLabel: formatTimestampLabel(data.createdAt),
        };
      });
    } catch {
      return [];
    }
  }, []);

  const submitProductReview = useCallback(
    async (productId: string, rating: number, comment: string): Promise<ProductReview> => {
      if (!user || !user.emailVerified) {
        throw new Error('Please sign in with Google to submit a verified review.');
      }
      const id = makeSafeId('rev');
      const authorName = (profile?.fullName || user.displayName || 'Customer').slice(0, 80);
      const cleanComment = comment.trim().slice(0, VALIDATION_LIMITS.commentMax);
      const cleanRating = Math.min(5, Math.max(1, Math.round(rating)));
      const hasOrdered = orders.some((o) => o.items.some((i) => i.productId === productId));

      const created: ProductReview = {
        id,
        productId,
        userId: user.uid,
        authorName,
        rating: cleanRating,
        comment: cleanComment,
        verifiedBuyer: hasOrdered,
        createdAtLabel: 'Just now',
      };

      if (catalogSeeded) {
        try {
          await setDoc(doc(db, 'products', productId, 'reviews', id), {
            productId,
            userId: user.uid,
            authorName,
            rating: cleanRating,
            comment: cleanComment,
            verifiedBuyer: hasOrdered,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(
            err,
            OperationType.CREATE,
            `products/${productId}/reviews/${id}`
          );
        }
      }
      showToast('Thank you for your review.', 'success');
      return created;
    },
    [user, profile, orders, catalogSeeded, showToast]
  );

  const submitInquiry = useCallback(
    async (name: string, email: string, subject: string, message: string) => {
      if (user && user.emailVerified) {
        const id = makeSafeId('inq');
        try {
          await setDoc(doc(db, 'inquiries', id), {
            userId: user.uid,
            name: name.trim().slice(0, VALIDATION_LIMITS.fullNameMax),
            email: email.trim().slice(0, VALIDATION_LIMITS.emailMax),
            subject: subject.trim().slice(0, 140),
            message: message.trim().slice(0, VALIDATION_LIMITS.messageMax),
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `inquiries/${id}`);
        }
      }
      showToast('Your message has been sent to our concierge team.', 'success');
    },
    [user, showToast]
  );

  const value: StoreContextValue = {
    authReady,
    user,
    isAdmin,
    profile,
    signInWithGoogle,
    signOut,
    currency,
    setCurrency,
    products,
    catalogSeeded,
    loadingProducts,
    refreshProducts,
    seedCatalog,
    saveProduct,
    adjustStock,
    deleteProduct,
    banners,
    saveBanner,
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    wishlist,
    toggleWishlist,
    addresses,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    updateProfileInfo,
    updateNotificationPrefs,
    orders,
    allOrders,
    allCustomers,
    lastPlacedOrder,
    placeOrder,
    updateOrderFulfillment,
    cancelOwnOrder,
    refreshOrders,
    fetchProductReviews,
    submitProductReview,
    submitInquiry,
    toast,
    showToast,
    dismissToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
