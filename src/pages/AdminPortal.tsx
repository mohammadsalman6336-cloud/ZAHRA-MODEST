import React, { useMemo, useState } from 'react';
import {
  Plus,
  Download,
  TrendingUp,
  ShoppingBag,
  Clock,
  Users,
  Wallet,
  Search,
  Edit3,
  Trash2,
  Eye,
  X,
  ArrowLeft,
  Database,
  Minus,
  ShieldAlert,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { LOCAL_ASSETS, STITCH_IMAGES, formatPrice } from '../data/catalog';
import {
  AppRoute,
  Banner,
  ColorSwatch,
  Order,
  OrderStatus,
  PRODUCT_CATEGORIES,
  Product,
  ProductCategory,
} from '../types';
import { SafeImage } from '../components/SafeImage';

interface AdminPortalProps {
  route:
    | 'admin-dashboard'
    | 'admin-products'
    | 'admin-orders'
    | 'admin-customers'
    | 'admin-banners';
  onNavigate: (route: AppRoute) => void;
}

const PRESET_SWATCHES: ColorSwatch[] = [
  { name: 'Black', hex: '#1A1A1A' },
  { name: 'Taupe', hex: '#D4C5B9' },
  { name: 'Espresso', hex: '#584323' },
  { name: 'Gold', hex: '#C5A880' },
  { name: 'Mocha', hex: '#8C7A6B' },
  { name: 'Rose', hex: '#E8C8C8' },
  { name: 'Warm Ivory', hex: '#EAE2D7' },
];

const PRESET_SIZES = ['Standard', 'One Size', 'Adjustable', 'S', 'M', 'L', 'XL', 'Pack of 4'];

const PRESET_IMAGES = [
  { label: 'Taupe Chiffon Hijab', url: STITCH_IMAGES.taupeHijab },
  { label: 'Classic Black Fabric', url: STITCH_IMAGES.blackFabric },
  { label: 'Black Niqab', url: STITCH_IMAGES.blackNiqab },
  { label: 'Beige Stoles', url: STITCH_IMAGES.beigeStoles },
  { label: 'Espresso Stole', url: STITCH_IMAGES.espressoStole },
  { label: 'Silk Abaya', url: STITCH_IMAGES.silkAbaya },
  { label: 'Gold Kaftan', url: STITCH_IMAGES.goldKaftan },
  { label: 'Magnetic Pin Set', url: STITCH_IMAGES.magneticPins },
];

const MONTHLY_SALES = [
  { month: 'Jan', value: 28400 },
  { month: 'Feb', value: 34900 },
  { month: 'Mar', value: 39200 },
  { month: 'Apr', value: 44600 },
  { month: 'May', value: 52650 },
  { month: 'Jun', value: 48750 },
];

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows
    .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const AdminPortal: React.FC<AdminPortalProps> = ({ route, onNavigate }) => {
  const {
    user,
    isAdmin,
    signInWithGoogle,
    currency,
    products,
    catalogSeeded,
    seedCatalog,
    saveProduct,
    adjustStock,
    deleteProduct,
    allOrders,
    orders,
    allCustomers,
    updateOrderFulfillment,
    banners,
    saveBanner,
    showToast,
  } = useStore();

  const [seeding, setSeeding] = useState(false);
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);

  // Products filter & pagination state
  const [prodSearch, setProdSearch] = useState('');
  const [prodCat, setProdCat] = useState('');
  const [prodStock, setProdStock] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);

  // Add/Edit Product modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [pTitle, setPTitle] = useState('');
  const [pSku, setPSku] = useState('');
  const [pCategory, setPCategory] = useState<ProductCategory>('Hijabs');
  const [pSubtitle, setPSubtitle] = useState('');
  const [pDescription, setPDescription] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pOriginalPrice, setPOriginalPrice] = useState('');
  const [pStock, setPStock] = useState('');
  const [pBadge, setPBadge] = useState('');
  const [pFeatured, setPFeatured] = useState(false);
  const [pImageUrl, setPImageUrl] = useState(STITCH_IMAGES.taupeHijab);
  const [pColors, setPColors] = useState<ColorSwatch[]>([PRESET_SWATCHES[0], PRESET_SWATCHES[1]]);
  const [pSizes, setPSizes] = useState<string[]>(['Standard']);
  const [savingProd, setSavingProd] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Orders filter & fulfillment modal
  const [orderFilter, setOrderFilter] = useState('');
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [editStatus, setEditStatus] = useState<OrderStatus>('Pending');
  const [editCourier, setEditCourier] = useState('');
  const [editWaybill, setEditWaybill] = useState('');
  const [editEstDelivery, setEditEstDelivery] = useState('');

  // Banner editing state
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);

  const displayOrders = isAdmin ? allOrders : orders;

  const totalSalesInr = useMemo(() => {
    const live = displayOrders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.total, 0);
    return live;
  }, [displayOrders]);

  const pendingCount = useMemo(
    () => displayOrders.filter((o) => o.status === 'Pending' || o.status === 'Processing').length,
    [displayOrders]
  );

  const inventoryByCategory = useMemo(() => {
    const groups = [
      { label: 'Hijabs', items: products.filter((p) => p.category === 'Hijabs') },
      { label: 'Stoles & Niqabs', items: products.filter((p) => p.category === 'Stoles' || p.category === 'Niqabs') },
      { label: 'Abayas & Kaftans', items: products.filter((p) => p.category === 'Abayas' || p.category === 'Kaftans') },
      { label: 'Accessories', items: products.filter((p) => p.category === 'Accessories') },
    ];
    return groups.map((g) => {
      const totalUnits = g.items.reduce((s, p) => s + p.stock, 0);
      const target = Math.max(1, g.items.length * 40);
      const pct = Math.min(100, Math.round((totalUnits / target) * 100));
      return { label: g.label, totalUnits, pct, low: pct < 40 };
    });
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (prodCat && p.category !== prodCat) return false;
      if (prodStock === 'in_stock' && p.stock <= 5) return false;
      if (prodStock === 'low_stock' && (p.stock === 0 || p.stock > 5)) return false;
      if (prodStock === 'out_of_stock' && p.stock > 0) return false;
      if (q && !`${p.title} ${p.sku} ${p.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, prodSearch, prodCat, prodStock]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const paginatedProducts = filteredProducts.slice((page - 1) * pageSize, page * pageSize);

  const filteredOrders = useMemo(() => {
    if (!orderFilter) return displayOrders;
    return displayOrders.filter((o) => o.status === orderFilter);
  }, [displayOrders, orderFilter]);

  const openAddModal = () => {
    setEditingId(undefined);
    setPTitle('');
    setPSku(`SKU-HIJ-${Math.floor(100 + Math.random() * 899)}`);
    setPCategory('Hijabs');
    setPSubtitle('');
    setPDescription('');
    setPPrice('');
    setPOriginalPrice('');
    setPStock('25');
    setPBadge('');
    setPFeatured(false);
    setPImageUrl(STITCH_IMAGES.taupeHijab);
    setPColors([PRESET_SWATCHES[0], PRESET_SWATCHES[1]]);
    setPSizes(['Standard']);
    setModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingId(p.id);
    setPTitle(p.title);
    setPSku(p.sku);
    setPCategory(p.category);
    setPSubtitle(p.subtitle || '');
    setPDescription(p.description);
    setPPrice(String(p.price));
    setPOriginalPrice(p.originalPrice ? String(p.originalPrice) : '');
    setPStock(String(p.stock));
    setPBadge(p.badge || '');
    setPFeatured(p.featured);
    setPImageUrl(p.imageUrl);
    setPColors(p.colors.length > 0 ? p.colors : [PRESET_SWATCHES[0]]);
    setPSizes(p.sizes.length > 0 ? p.sizes : ['Standard']);
    setModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pTitle.trim() || !pSku.trim() || !pDescription.trim()) return;
    setSavingProd(true);
    try {
      await saveProduct(
        {
          title: pTitle.trim(),
          sku: pSku.trim(),
          category: pCategory,
          subtitle: pSubtitle.trim(),
          description: pDescription.trim(),
          price: Number(pPrice) || 0,
          originalPrice: pOriginalPrice ? Number(pOriginalPrice) : null,
          stock: Number(pStock) || 0,
          rating: 4.9,
          reviewCount: editingId
            ? products.find((x) => x.id === editingId)?.reviewCount || 0
            : 0,
          colors: pColors,
          sizes: pSizes,
          imageUrl: pImageUrl.trim() || STITCH_IMAGES.taupeHijab,
          gallery: [pImageUrl.trim() || STITCH_IMAGES.taupeHijab],
          badge: pBadge.trim() || null,
          featured: pFeatured,
        },
        editingId
      );
      setModalOpen(false);
    } finally {
      setSavingProd(false);
    }
  };

  const toggleColor = (swatch: ColorSwatch) => {
    setPColors((prev) =>
      prev.some((c) => c.name === swatch.name)
        ? prev.filter((c) => c.name !== swatch.name)
        : [...prev, swatch].slice(0, 8)
    );
  };

  const toggleSize = (size: string) => {
    setPSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size].slice(0, 6)
    );
  };

  const openOrderEditor = (ord: Order) => {
    setActiveOrder(ord);
    setEditStatus(ord.status);
    setEditCourier(ord.courier);
    setEditWaybill(ord.waybill);
    setEditEstDelivery(ord.estimatedDelivery);
  };

  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrder) return;
    await updateOrderFulfillment(activeOrder.id, {
      status: editStatus,
      courier: editCourier,
      waybill: editWaybill,
      estimatedDelivery: editEstDelivery,
    });
    setActiveOrder(null);
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedCatalog();
    } finally {
      setSeeding(false);
    }
  };

  const handleExportProductsCsv = () => {
    downloadCsv('zehra-modest-products.csv', [
      ['SKU', 'Title', 'Category', 'Stock', 'Price (INR)', 'Original Price (INR)'],
      ...filteredProducts.map((p) => [
        p.sku,
        p.title,
        p.category,
        String(p.stock),
        String(p.price),
        p.originalPrice ? String(p.originalPrice) : '',
      ]),
    ]);
    showToast('Exported products CSV.', 'success');
  };

  const handleExportOrdersCsv = () => {
    downloadCsv('zehra-modest-orders.csv', [
      ['Order Number', 'Customer', 'Email', 'Total (INR)', 'Payment', 'Status', 'Waybill'],
      ...displayOrders.map((o) => [
        o.orderNumber,
        o.customerName,
        o.customerEmail,
        String(o.total),
        o.paymentMethod,
        o.status,
        o.waybill,
      ]),
    ]);
    showToast('Exported orders report CSV.', 'success');
  };

  const adminNav: { label: string; target: AdminPortalProps['route'] }[] = [
    { label: 'Dashboard', target: 'admin-dashboard' },
    { label: 'Products', target: 'admin-products' },
    { label: 'Orders', target: 'admin-orders' },
    { label: 'Customers', target: 'admin-customers' },
    { label: 'Banners', target: 'admin-banners' },
  ];

  // SVG chart coordinates
  const maxSales = Math.max(...MONTHLY_SALES.map((d) => d.value));
  const chartPoints = MONTHLY_SALES.map((d, i) => ({
    ...d,
    x: (i / (MONTHLY_SALES.length - 1)) * 560 + 20,
    y: 175 - (d.value / maxSales) * 140,
  }));
  const linePath = chartPoints
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
    .join(' ');
  const areaPath = `${linePath} L ${chartPoints[chartPoints.length - 1].x} 195 L ${chartPoints[0].x} 195 Z`;

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background">
      {/* Dedicated Admin TopNavBar matching Stitch Admin Dashboard */}
      <header className="bg-surface border-b border-outline/20 sticky top-0 z-40">
        <div className="flex justify-between items-center gap-6 w-full px-6 py-3.5 max-w-7xl mx-auto">
          <div className="flex items-center gap-6 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('admin-dashboard')}
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
            >
              <SafeImage
                src={LOCAL_ASSETS.logo}
                alt="ZEHRA MODEST"
                className="h-9 w-9 object-contain"
              />
              <span className="font-serif text-lg font-bold text-primary tracking-wide">
                ZEHRA MODEST
              </span>
              <span className="text-[11px] text-outline tracking-wider hidden sm:inline">
                / Admin
              </span>
            </button>

            <nav className="hidden md:flex items-center gap-6" aria-label="Admin navigation">
              {adminNav.map((item) => (
                <button
                  key={item.target}
                  type="button"
                  onClick={() => onNavigate(item.target)}
                  className={`text-sm font-medium pb-0.5 whitespace-nowrap shrink-0 transition-colors ${
                    route === item.target
                      ? 'text-primary font-semibold border-b-2 border-primary'
                      : 'text-on-surface-variant hover:text-primary border-b-2 border-transparent'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="text-xs font-medium text-on-surface-variant hover:text-primary inline-flex items-center gap-1.5 px-3 py-2 border border-outline/25 rounded whitespace-nowrap"
            >
              <ArrowLeft size={14} />
              <span>Storefront</span>
            </button>
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-outline/20">
              <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center text-xs font-bold">
                {user?.displayName?.[0]?.toUpperCase() || 'A'}
              </div>
              <span className="text-xs font-medium text-primary hidden lg:inline max-w-[100px] truncate">
                {isAdmin ? user?.displayName?.split(' ')[0] || 'Admin' : 'Read-Only'}
              </span>
            </div>
          </div>
        </div>

        {/* Mobile Admin Sub-nav */}
        <div className="md:hidden flex items-center gap-1 overflow-x-auto no-scrollbar px-4 py-2 border-t border-outline/10 bg-surface-container-low">
          {adminNav.map((item) => (
            <button
              key={item.target}
              type="button"
              onClick={() => onNavigate(item.target)}
              className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 ${
                route === item.target
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 sm:py-10 space-y-8">
        {/* Admin Auth / Seeding Banner */}
        {!isAdmin ? (
          <div className="bg-surface-container-low border border-outline/25 rounded-lg p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldAlert size={19} className="text-secondary mt-0.5 shrink-0" />
              <div className="text-xs text-on-surface-variant leading-relaxed">
                <strong className="text-primary block text-sm font-medium mb-0.5">
                  Admin Sign-In Required for Live Edits
                </strong>
                You are viewing the console in read-only preview mode. Sign in with the authorized
                store admin Google account to add products, update inventory, or manage customer
                orders in Firestore.
              </div>
            </div>
            {!user && (
              <button
                type="button"
                onClick={signInWithGoogle}
                className="bg-primary text-on-primary px-4 py-2 rounded text-xs font-medium hover:opacity-90 whitespace-nowrap self-start sm:self-auto"
              >
                Sign in with Google
              </button>
            )}
          </div>
        ) : (
          !catalogSeeded && (
            <div className="bg-surface-container-low border border-secondary/35 rounded-lg p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Database size={18} className="text-secondary mt-0.5 shrink-0" />
                <div className="text-xs text-on-surface-variant leading-relaxed">
                  <strong className="text-primary block text-sm font-medium">
                    Initialize Live Firestore Catalog
                  </strong>
                  Your Firestore products collection is currently empty. Publish the 10 curated
                  ZEHRA MODEST products and homepage banners to start managing live inventory.
                </div>
              </div>
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeed}
                className="bg-primary text-on-primary px-4 py-2.5 rounded text-xs font-medium hover:opacity-90 disabled:opacity-50 whitespace-nowrap self-start sm:self-auto"
              >
                {seeding ? 'Publishing...' : 'Publish Initial Catalog'}
              </button>
            </div>
          )
        )}

        {/* VIEW 1: ADMIN DASHBOARD */}
        {route === 'admin-dashboard' && (
          <>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="font-serif text-3xl sm:text-4xl font-medium text-primary">
                  Dashboard Overview
                </h1>
                <p className="text-sm text-on-surface-variant mt-1">
                  Welcome back, manage your modest fashion boutique seamlessly.
                </p>
              </div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  onClick={openAddModal}
                  className="bg-primary text-on-primary px-4 py-2.5 rounded text-xs font-medium inline-flex items-center gap-1.5 hover:opacity-90"
                >
                  <Plus size={15} />
                  <span>Add Product</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportOrdersCsv}
                  className="bg-surface-container border border-outline/25 px-4 py-2.5 rounded text-xs font-medium inline-flex items-center gap-1.5 hover:bg-surface-container-high"
                >
                  <Download size={15} />
                  <span>Export Report</span>
                </button>
              </div>
            </div>

            {/* 4-column KPI Bento Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-surface-container-low border border-outline/20 p-5 rounded-lg flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-medium text-on-surface-variant tracking-wide">
                    Total Sales
                  </span>
                  <Wallet size={18} className="text-secondary" />
                </div>
                <div className="mt-4">
                  <h2 className="font-serif text-2xl font-bold text-primary tabular-nums">
                    {formatPrice(totalSalesInr, currency)}
                  </h2>
                  <p className="flex items-center gap-1 mt-1 text-emerald-700 text-xs">
                    <TrendingUp size={13} />
                    <span>Live order revenue</span>
                  </p>
                </div>
              </div>

              <div className="bg-surface-container-low border border-outline/20 p-5 rounded-lg flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-medium text-on-surface-variant tracking-wide">
                    Total Orders
                  </span>
                  <ShoppingBag size={18} className="text-secondary" />
                </div>
                <div className="mt-4">
                  <h2 className="font-serif text-2xl font-bold text-primary tabular-nums">
                    {displayOrders.length}
                  </h2>
                  <p className="text-on-surface-variant text-xs mt-1">All recorded orders</p>
                </div>
              </div>

              <div className="bg-surface-container-low border border-outline/20 p-5 rounded-lg flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-medium text-on-surface-variant tracking-wide">
                    Pending Orders
                  </span>
                  <Clock size={18} className="text-error" />
                </div>
                <div className="mt-4">
                  <h2 className="font-serif text-2xl font-bold text-primary tabular-nums">
                    {pendingCount}
                  </h2>
                  <p className="text-on-surface-variant text-xs mt-1">Requires fulfillment</p>
                </div>
              </div>

              <div className="bg-surface-container-low border border-outline/20 p-5 rounded-lg flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-medium text-on-surface-variant tracking-wide">
                    Registered Customers
                  </span>
                  <Users size={18} className="text-secondary" />
                </div>
                <div className="mt-4">
                  <h2 className="font-serif text-2xl font-bold text-primary tabular-nums">
                    {isAdmin ? allCustomers.length : user ? 1 : 0}
                  </h2>
                  <p className="text-on-surface-variant text-xs mt-1">Active boutique accounts</p>
                </div>
              </div>
            </div>

            {/* Sales Overview & Inventory Health */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-surface-container-low border border-outline/20 p-6 rounded-lg">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-serif text-xl font-medium text-primary">Sales Overview</h3>
                  <span className="text-xs text-on-surface-variant tabular-nums">
                    {hoveredMonth !== null
                      ? `${MONTHLY_SALES[hoveredMonth].month}: ${formatPrice(
                          MONTHLY_SALES[hoveredMonth].value,
                          currency
                        )}`
                      : '2026 Seasonal Trend'}
                  </span>
                </div>
                <div className="h-56 relative">
                  <svg
                    viewBox="0 0 600 205"
                    className="w-full h-full overflow-visible"
                    preserveAspectRatio="none"
                  >
                    <path d={areaPath} fill="#725b38" fillOpacity="0.1" />
                    <path d={linePath} fill="none" stroke="#725b38" strokeWidth="2.5" />
                    {chartPoints.map((pt, i) => (
                      <circle
                        key={pt.month}
                        cx={pt.x}
                        cy={pt.y}
                        r={hoveredMonth === i ? 6 : 4}
                        fill={hoveredMonth === i ? '#000000' : '#725b38'}
                        className="cursor-pointer transition-all"
                        onMouseEnter={() => setHoveredMonth(i)}
                        onMouseLeave={() => setHoveredMonth(null)}
                      />
                    ))}
                  </svg>
                </div>
                <div className="flex justify-between text-xs text-on-surface-variant pt-2 border-t border-outline/15 px-2">
                  {MONTHLY_SALES.map((m) => (
                    <span key={m.month}>{m.month}</span>
                  ))}
                </div>
                <div className="flex justify-between items-center mt-4 text-xs text-on-surface-variant">
                  <span>Hover points to inspect monthly revenue benchmarks</span>
                  <span className="font-semibold text-primary tabular-nums">
                    6-Mo Total: {formatPrice(248500 + totalSalesInr, currency)}
                  </span>
                </div>
              </div>

              <div className="bg-surface-container-low border border-outline/20 p-6 rounded-lg flex flex-col justify-between">
                <div>
                  <h3 className="font-serif text-xl font-medium text-primary mb-5">
                    Inventory Health
                  </h3>
                  <div className="space-y-4">
                    {inventoryByCategory.map((cat) => (
                      <div key={cat.label}>
                        <div className="flex justify-between text-xs mb-1.5 tabular-nums">
                          <span className="text-on-surface-variant">{cat.label}</span>
                          <span className={`font-semibold ${cat.low ? 'text-error' : 'text-primary'}`}>
                            {cat.totalUnits} units ({cat.pct}%)
                          </span>
                        </div>
                        <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${cat.low ? 'bg-error' : 'bg-primary'}`}
                            style={{ width: `${cat.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('admin-products')}
                  className="w-full mt-6 py-2.5 bg-surface border border-outline/25 rounded text-xs font-medium hover:border-primary transition-colors"
                >
                  Manage Inventory
                </button>
              </div>
            </div>

            {/* Recent Orders Table */}
            <div className="bg-surface-container-low border border-outline/20 rounded-lg overflow-hidden">
              <div className="p-5 border-b border-outline/15 flex justify-between items-center">
                <h3 className="font-serif text-xl font-medium text-primary">Recent Orders</h3>
                <button
                  type="button"
                  onClick={() => onNavigate('admin-orders')}
                  className="text-xs text-primary font-semibold hover:underline"
                >
                  View All →
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-outline/15 text-on-surface-variant text-xs bg-surface-container">
                      <th className="p-4 font-medium">Order ID</th>
                      <th className="p-4 font-medium">Customer</th>
                      <th className="p-4 font-medium">Amount</th>
                      <th className="p-4 font-medium">Status</th>
                      <th className="p-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline/10 tabular-nums">
                    {displayOrders.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-xs text-on-surface-variant">
                          No orders placed yet. Orders placed via Checkout will appear here in real
                          time.
                        </td>
                      </tr>
                    ) : (
                      displayOrders.slice(0, 6).map((ord) => (
                        <tr key={ord.id} className="hover:bg-surface-container/40">
                          <td className="p-4 font-semibold text-primary font-mono text-xs">
                            {ord.orderNumber}
                          </td>
                          <td className="p-4">{ord.customerName}</td>
                          <td className="p-4 font-semibold">
                            {formatPrice(ord.total, currency)}
                          </td>
                          <td className="p-4 text-xs font-medium text-secondary">{ord.status}</td>
                          <td className="p-4 text-right">
                            <button
                              type="button"
                              onClick={() => openOrderEditor(ord)}
                              aria-label={`Manage order ${ord.orderNumber}`}
                              className="text-on-surface-variant hover:text-primary p-1.5"
                            >
                              <Eye size={16} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* VIEW 2: ADMIN PRODUCT MANAGEMENT */}
        {route === 'admin-products' && (
          <>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="font-serif text-3xl sm:text-4xl font-medium text-primary">
                  Product Inventory &amp; Management
                </h1>
                <p className="text-sm text-on-surface-variant mt-1">
                  Manage catalog items, track inventory levels, pricing, and variant options.
                </p>
              </div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  onClick={openAddModal}
                  className="bg-primary text-on-primary px-4 py-2.5 rounded text-xs font-medium inline-flex items-center gap-1.5 hover:opacity-90"
                >
                  <Plus size={15} />
                  <span>Add New Product</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportProductsCsv}
                  className="border border-outline/35 bg-surface text-primary px-4 py-2.5 rounded text-xs font-medium inline-flex items-center gap-1.5 hover:border-primary"
                >
                  <Download size={15} />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {/* Search & Filters */}
            <div className="bg-surface-container-low border border-outline/20 p-4 rounded-lg flex flex-col md:flex-row gap-3 items-center justify-between">
              <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto flex-1">
                <div className="relative w-full sm:w-72">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
                  <input
                    type="text"
                    value={prodSearch}
                    onChange={(e) => {
                      setProdSearch(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Search by name, SKU..."
                    className="w-full bg-surface border border-outline/30 rounded pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-primary"
                  />
                </div>
                <select
                  value={prodCat}
                  onChange={(e) => {
                    setProdCat(e.target.value);
                    setPage(1);
                  }}
                  className="w-full sm:w-auto bg-surface border border-outline/30 rounded px-3 py-2 text-xs focus:outline-none focus:border-primary"
                >
                  <option value="">All Categories</option>
                  {PRODUCT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={prodStock}
                  onChange={(e) => {
                    setProdStock(e.target.value);
                    setPage(1);
                  }}
                  className="w-full sm:w-auto bg-surface border border-outline/30 rounded px-3 py-2 text-xs focus:outline-none focus:border-primary"
                >
                  <option value="">All Stock Status</option>
                  <option value="in_stock">In Stock (&gt;5)</option>
                  <option value="low_stock">Low Stock (1–5)</option>
                  <option value="out_of_stock">Out of Stock (0)</option>
                </select>
              </div>
              <div className="text-xs text-on-surface-variant whitespace-nowrap tabular-nums">
                Showing{' '}
                <strong className="text-primary">
                  {filteredProducts.length === 0 ? 0 : (page - 1) * pageSize + 1}–
                  {Math.min(page * pageSize, filteredProducts.length)}
                </strong>{' '}
                of <strong className="text-primary">{filteredProducts.length}</strong> products
              </div>
            </div>

            {/* Table */}
            <div className="bg-surface border border-outline/20 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-outline/20 bg-surface-container-low text-on-surface-variant text-xs">
                      <th className="py-3.5 px-5 font-medium">Product Image &amp; Name</th>
                      <th className="py-3.5 px-5 font-medium">Category</th>
                      <th className="py-3.5 px-5 font-medium">SKU &amp; Stock Level</th>
                      <th className="py-3.5 px-5 font-medium">Price</th>
                      <th className="py-3.5 px-5 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline/10 tabular-nums">
                    {paginatedProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-surface-container-lowest transition-colors">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3.5">
                            <div className="w-12 h-14 rounded overflow-hidden bg-surface-container border border-outline/15 shrink-0">
                              <SafeImage
                                src={p.imageUrl}
                                fallbackSrc={p.fallbackImage}
                                alt={p.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-primary truncate">{p.title}</div>
                              <div className="flex items-center gap-1.5 mt-1">
                                {p.colors.slice(0, 4).map((c) => (
                                  <span
                                    key={c.name}
                                    title={c.name}
                                    className="inline-block w-3 h-3 rounded-full border border-outline/30"
                                    style={{ backgroundColor: c.hex }}
                                  />
                                ))}
                                <span className="text-xs text-on-surface-variant ml-1 truncate">
                                  Sizes: {p.sizes.join(', ')}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-5 text-xs text-on-surface-variant">
                          {p.category}
                        </td>
                        <td className="py-3.5 px-5">
                          <div className="font-mono text-xs text-on-surface-variant">{p.sku}</div>
                          <div className="mt-1 flex items-center gap-2 text-xs">
                            <span
                              className={`font-medium ${
                                p.stock === 0
                                  ? 'text-error'
                                  : p.stock <= 5
                                  ? 'text-amber-700'
                                  : 'text-emerald-700'
                              }`}
                            >
                              {p.stock === 0
                                ? 'Out of Stock (0)'
                                : p.stock <= 5
                                ? `Low Stock (${p.stock})`
                                : `In Stock (${p.stock})`}
                            </span>
                            <div className="inline-flex items-center border border-outline/25 rounded bg-surface-container-low">
                              <button
                                type="button"
                                onClick={() => adjustStock(p.id, -1)}
                                aria-label="Decrease stock"
                                className="p-0.5 px-1 hover:text-primary"
                              >
                                <Minus size={11} />
                              </button>
                              <button
                                type="button"
                                onClick={() => adjustStock(p.id, 1)}
                                aria-label="Increase stock"
                                className="p-0.5 px-1 hover:text-primary border-l border-outline/20"
                              >
                                <Plus size={11} />
                              </button>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-5">
                          <div className="font-semibold text-primary">
                            {formatPrice(p.price, currency)}
                          </div>
                          {p.originalPrice && p.originalPrice > p.price && (
                            <div className="text-xs text-outline line-through">
                              {formatPrice(p.originalPrice, currency)}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(p)}
                              title="Edit product"
                              className="p-1.5 hover:bg-surface-container rounded text-on-surface-variant hover:text-primary"
                            >
                              <Edit3 size={16} />
                            </button>
                            {confirmDeleteId === p.id ? (
                              <button
                                type="button"
                                onClick={() => {
                                  deleteProduct(p.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="text-[11px] bg-error text-on-error px-2 py-1 rounded font-medium"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(p.id)}
                                title="Delete product"
                                className="p-1.5 hover:bg-error-container rounded text-on-surface-variant hover:text-error"
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="px-5 py-3.5 bg-surface-container-low border-t border-outline/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-on-surface-variant">
                  <span>Items per page:</span>
                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setPage(1);
                    }}
                    className="bg-surface border border-outline/30 rounded px-2 py-1 text-on-surface"
                  >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                  </select>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1.5 rounded border border-outline/30 bg-surface disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="px-2 tabular-nums text-on-surface-variant">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="px-3 py-1.5 rounded border border-outline/30 bg-surface disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        {/* VIEW 3: ADMIN ORDERS */}
        {route === 'admin-orders' && (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-serif text-3xl sm:text-4xl font-medium text-primary">
                  Order Fulfillment
                </h1>
                <p className="text-sm text-on-surface-variant mt-1">
                  Update shipment statuses, assign couriers, and sync waybills to customer accounts.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <select
                  value={orderFilter}
                  onChange={(e) => setOrderFilter(e.target.value)}
                  className="bg-surface border border-outline/30 rounded px-3 py-2 text-xs"
                >
                  <option value="">All Statuses</option>
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleExportOrdersCsv}
                  className="border border-outline/35 bg-surface px-4 py-2 rounded text-xs font-medium inline-flex items-center gap-1.5"
                >
                  <Download size={14} />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            <div className="bg-surface border border-outline/20 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-outline/20 bg-surface-container-low text-on-surface-variant text-xs">
                      <th className="p-4 font-medium">Order</th>
                      <th className="p-4 font-medium">Customer</th>
                      <th className="p-4 font-medium">Items</th>
                      <th className="p-4 font-medium">Payment</th>
                      <th className="p-4 font-medium">Total</th>
                      <th className="p-4 font-medium">Status</th>
                      <th className="p-4 font-medium text-right">Manage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline/10 tabular-nums">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-10 text-center text-xs text-on-surface-variant">
                          No orders match the current filter.
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((ord) => (
                        <tr key={ord.id} className="hover:bg-surface-container-lowest">
                          <td className="p-4">
                            <div className="font-mono font-semibold text-xs text-primary">
                              {ord.orderNumber}
                            </div>
                            <div className="text-[11px] text-outline">{ord.createdAtLabel}</div>
                          </td>
                          <td className="p-4">
                            <div className="font-medium text-primary text-xs">
                              {ord.customerName}
                            </div>
                            <div className="text-[11px] text-outline">{ord.customerEmail}</div>
                          </td>
                          <td className="p-4 text-xs text-on-surface-variant">
                            {ord.items.reduce((s, i) => s + i.quantity, 0)} items
                          </td>
                          <td className="p-4 text-xs text-on-surface-variant uppercase">
                            {ord.paymentMethod}
                          </td>
                          <td className="p-4 font-semibold text-primary">
                            {formatPrice(ord.total, currency)}
                          </td>
                          <td className="p-4 text-xs font-semibold text-secondary">{ord.status}</td>
                          <td className="p-4 text-right">
                            <button
                              type="button"
                              onClick={() => openOrderEditor(ord)}
                              className="border border-outline/30 px-3 py-1.5 rounded text-xs font-medium hover:border-primary"
                            >
                              Update
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* VIEW 4: ADMIN CUSTOMERS */}
        {route === 'admin-customers' && (
          <>
            <div>
              <h1 className="font-serif text-3xl sm:text-4xl font-medium text-primary">
                Customer Directory
              </h1>
              <p className="text-sm text-on-surface-variant mt-1">
                Verified customer accounts synced from Firebase Authentication and Firestore.
              </p>
            </div>
            <div className="bg-surface border border-outline/20 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-outline/20 bg-surface-container-low text-on-surface-variant text-xs">
                      <th className="p-4 font-medium">Customer</th>
                      <th className="p-4 font-medium">Email</th>
                      <th className="p-4 font-medium">Currency</th>
                      <th className="p-4 font-medium">Wishlist Items</th>
                      <th className="p-4 font-medium text-right">Orders</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline/10 tabular-nums">
                    {allCustomers.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-10 text-center text-xs text-on-surface-variant">
                          {isAdmin
                            ? 'No registered customers found yet.'
                            : 'Sign in with an Admin account to view the customer directory.'}
                        </td>
                      </tr>
                    ) : (
                      allCustomers.map((c) => {
                        const count = allOrders.filter((o) => o.userId === c.uid).length;
                        return (
                          <tr key={c.uid} className="hover:bg-surface-container-lowest">
                            <td className="p-4 font-medium text-primary">{c.fullName}</td>
                            <td className="p-4 text-xs text-on-surface-variant">{c.email}</td>
                            <td className="p-4 text-xs text-on-surface-variant">
                              {c.preferredCurrency}
                            </td>
                            <td className="p-4 text-xs text-on-surface-variant">
                              {c.wishlist?.length || 0}
                            </td>
                            <td className="p-4 text-right font-semibold">{count}</td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* VIEW 5: ADMIN BANNERS */}
        {route === 'admin-banners' && (
          <>
            <div>
              <h1 className="font-serif text-3xl sm:text-4xl font-medium text-primary">
                Homepage Banners
              </h1>
              <p className="text-sm text-on-surface-variant mt-1">
                Customize hero, new arrivals, and editorial campaign headlines across the
                storefront.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {banners.map((b) => (
                <div
                  key={b.id}
                  className="bg-surface-container-low border border-outline/20 rounded-lg overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[16/10] bg-surface-container overflow-hidden">
                      <SafeImage
                        src={b.imageUrl}
                        fallbackSrc={LOCAL_ASSETS.heroBanner}
                        alt={b.headline}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-5 space-y-1.5">
                      <span className="text-[11px] font-medium text-secondary uppercase tracking-wider">
                        Slot: {b.slot.replace('_', ' ')}
                      </span>
                      <h2 className="font-serif text-xl font-medium text-primary">{b.headline}</h2>
                      <p className="text-xs text-on-surface-variant line-clamp-2">
                        {b.subheadline}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5">
                    <button
                      type="button"
                      onClick={() => setEditingBanner({ ...b })}
                      className="w-full border border-primary text-primary py-2 rounded text-xs font-medium hover:bg-primary hover:text-on-primary transition-colors"
                    >
                      Edit Banner
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>

      {/* Add / Edit Product Modal (matching Stitch Admin Product Management design) */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-primary/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-surface border border-outline/30 w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-lg p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-outline/15">
              <div>
                <h2 className="font-serif text-2xl font-medium text-primary">
                  {editingId ? 'Edit Product' : 'Add New Product'}
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Configure details, variants, and imagery for your modest wear catalog.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 text-on-surface-variant hover:text-primary rounded"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-on-surface mb-1">
                    Product Title
                  </label>
                  <input
                    required
                    minLength={2}
                    maxLength={140}
                    value={pTitle}
                    onChange={(e) => setPTitle(e.target.value)}
                    placeholder="e.g. Ethereal Silk Chiffon Hijab"
                    className="w-full bg-surface-container-lowest border border-outline/30 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-on-surface mb-1">Category</label>
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value as ProductCategory)}
                    className="w-full bg-surface-container-lowest border border-outline/30 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                  >
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-on-surface mb-1">SKU</label>
                  <input
                    required
                    maxLength={40}
                    value={pSku}
                    onChange={(e) => setPSku(e.target.value)}
                    placeholder="SKU-HIJ-010"
                    className="w-full bg-surface-container-lowest border border-outline/30 rounded px-3 py-2 text-sm font-mono focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-on-surface mb-1">
                    Subtitle (optional)
                  </label>
                  <input
                    maxLength={120}
                    value={pSubtitle}
                    onChange={(e) => setPSubtitle(e.target.value)}
                    placeholder="Signature Chiffon"
                    className="w-full bg-surface-container-lowest border border-outline/30 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-on-surface mb-1">
                    Label (optional)
                  </label>
                  <input
                    maxLength={40}
                    value={pBadge}
                    onChange={(e) => setPBadge(e.target.value)}
                    placeholder="e.g. 25% OFF or New Arrival"
                    className="w-full bg-surface-container-lowest border border-outline/30 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-on-surface mb-1">
                  Description
                </label>
                <textarea
                  required
                  minLength={4}
                  maxLength={2000}
                  rows={3}
                  value={pDescription}
                  onChange={(e) => setPDescription(e.target.value)}
                  placeholder="Provide detail about the fabric weave, drape, opacity, and styling..."
                  className="w-full bg-surface-container-lowest border border-outline/30 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-on-surface mb-1">
                    Selling Price (INR ₹)
                  </label>
                  <input
                    required
                    type="number"
                    min={0}
                    max={1000000}
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    placeholder="349"
                    className="w-full bg-surface-container-lowest border border-outline/30 rounded px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-on-surface mb-1">
                    Original MRP (INR ₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={1000000}
                    value={pOriginalPrice}
                    onChange={(e) => setPOriginalPrice(e.target.value)}
                    placeholder="499"
                    className="w-full bg-surface-container-lowest border border-outline/30 rounded px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-on-surface mb-1">
                    Stock Quantity
                  </label>
                  <input
                    required
                    type="number"
                    min={0}
                    max={100000}
                    value={pStock}
                    onChange={(e) => setPStock(e.target.value)}
                    placeholder="42"
                    className="w-full bg-surface-container-lowest border border-outline/30 rounded px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-on-surface mb-2">
                    Color Swatches
                  </label>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {PRESET_SWATCHES.map((sw) => {
                      const active = pColors.some((c) => c.name === sw.name);
                      return (
                        <button
                          key={sw.name}
                          type="button"
                          title={sw.name}
                          onClick={() => toggleColor(sw)}
                          className={`w-7 h-7 rounded-full border transition-all ${
                            active
                              ? 'ring-2 ring-offset-2 ring-primary border-primary'
                              : 'border-outline/30 opacity-65 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: sw.hex }}
                        />
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-on-surface mb-2">
                    Size Options
                  </label>
                  <div className="flex flex-wrap gap-3 text-xs">
                    {PRESET_SIZES.map((sz) => (
                      <label key={sz} className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={pSizes.includes(sz)}
                          onChange={() => toggleSize(sz)}
                          className="rounded border-outline accent-black"
                        />
                        <span>{sz}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-on-surface">
                  Product Image URL (or pick studio preset)
                </label>
                <input
                  required
                  maxLength={1200}
                  value={pImageUrl}
                  onChange={(e) => setPImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-surface-container-lowest border border-outline/30 rounded px-3 py-2 text-xs focus:outline-none focus:border-primary"
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {PRESET_IMAGES.map((img) => (
                    <button
                      key={img.label}
                      type="button"
                      onClick={() => setPImageUrl(img.url)}
                      className={`text-[11px] px-2.5 py-1 rounded border transition-colors ${
                        pImageUrl === img.url
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface-container-low border-outline/20 text-on-surface-variant hover:border-primary'
                      }`}
                    >
                      {img.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={pFeatured}
                  onChange={(e) => setPFeatured(e.target.checked)}
                  className="rounded border-outline accent-black"
                />
                <span>Feature in Homepage Best Sellers</span>
              </label>

              <div className="flex justify-end gap-3 pt-4 border-t border-outline/15">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded border border-outline/35 text-xs font-medium hover:bg-surface-container"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProd}
                  className="px-5 py-2.5 rounded bg-primary text-on-primary text-xs font-medium hover:opacity-90 disabled:opacity-50"
                >
                  {savingProd ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order Fulfillment Editor Modal */}
      {activeOrder && (
        <div
          className="fixed inset-0 z-50 bg-primary/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setActiveOrder(null)}
        >
          <div
            className="bg-surface border border-outline/30 w-full max-w-lg rounded-lg p-6 sm:p-7 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center pb-3 border-b border-outline/15">
              <div>
                <h2 className="font-serif text-xl font-medium text-primary">
                  Order {activeOrder.orderNumber}
                </h2>
                <p className="text-xs text-on-surface-variant">
                  {activeOrder.customerName} · {formatPrice(activeOrder.total, currency)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveOrder(null)}
                className="p-1 text-on-surface-variant hover:text-primary"
              >
                <X size={18} />
              </button>
            </div>

            <div className="text-xs text-on-surface-variant space-y-1 bg-surface-container-low p-3.5 rounded">
              <p>
                <strong className="text-primary">Ship To:</strong> {activeOrder.shippingAddress}
              </p>
              <p>
                <strong className="text-primary">Phone:</strong> {activeOrder.shippingPhone}
              </p>
              <p>
                <strong className="text-primary">Payment:</strong>{' '}
                {activeOrder.paymentDetail || activeOrder.paymentMethod.toUpperCase()}
              </p>
            </div>

            <form onSubmit={handleSaveOrder} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-on-surface mb-1">
                  Fulfillment Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as OrderStatus)}
                  className="w-full bg-surface-container-lowest border border-outline/30 rounded px-3 py-2 text-sm"
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-on-surface mb-1">Courier</label>
                  <input
                    value={editCourier}
                    onChange={(e) => setEditCourier(e.target.value)}
                    className="w-full bg-surface-container-lowest border border-outline/30 rounded px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-on-surface mb-1">Waybill</label>
                  <input
                    value={editWaybill}
                    onChange={(e) => setEditWaybill(e.target.value)}
                    className="w-full bg-surface-container-lowest border border-outline/30 rounded px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-on-surface mb-1">
                  Estimated Delivery
                </label>
                <input
                  value={editEstDelivery}
                  onChange={(e) => setEditEstDelivery(e.target.value)}
                  className="w-full bg-surface-container-lowest border border-outline/30 rounded px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-outline/15">
                <button
                  type="button"
                  onClick={() => setActiveOrder(null)}
                  className="px-4 py-2 text-xs border border-outline/35 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs bg-primary text-on-primary rounded font-medium hover:opacity-90"
                >
                  Save Fulfillment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Banner Editor Modal */}
      {editingBanner && (
        <div
          className="fixed inset-0 z-50 bg-primary/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setEditingBanner(null)}
        >
          <div
            className="bg-surface border border-outline/30 w-full max-w-lg rounded-lg p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center pb-3 border-b border-outline/15">
              <h2 className="font-serif text-xl font-medium text-primary">
                Edit Banner ({editingBanner.slot.replace('_', ' ')})
              </h2>
              <button
                type="button"
                onClick={() => setEditingBanner(null)}
                className="p-1 text-on-surface-variant hover:text-primary"
              >
                <X size={18} />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await saveBanner(editingBanner);
                setEditingBanner(null);
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-xs font-medium mb-1">Kicker</label>
                <input
                  maxLength={80}
                  value={editingBanner.kicker || ''}
                  onChange={(e) =>
                    setEditingBanner({ ...editingBanner, kicker: e.target.value })
                  }
                  className="w-full bg-surface-container-lowest border border-outline/30 rounded px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Headline</label>
                <input
                  required
                  minLength={2}
                  maxLength={140}
                  value={editingBanner.headline}
                  onChange={(e) =>
                    setEditingBanner({ ...editingBanner, headline: e.target.value })
                  }
                  className="w-full bg-surface-container-lowest border border-outline/30 rounded px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Subheadline</label>
                <textarea
                  rows={2}
                  maxLength={300}
                  value={editingBanner.subheadline}
                  onChange={(e) =>
                    setEditingBanner({ ...editingBanner, subheadline: e.target.value })
                  }
                  className="w-full bg-surface-container-lowest border border-outline/30 rounded px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">CTA Button Label</label>
                <input
                  required
                  maxLength={50}
                  value={editingBanner.ctaLabel}
                  onChange={(e) =>
                    setEditingBanner({ ...editingBanner, ctaLabel: e.target.value })
                  }
                  className="w-full bg-surface-container-lowest border border-outline/30 rounded px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Image URL</label>
                <input
                  required
                  maxLength={1200}
                  value={editingBanner.imageUrl}
                  onChange={(e) =>
                    setEditingBanner({ ...editingBanner, imageUrl: e.target.value })
                  }
                  className="w-full bg-surface-container-lowest border border-outline/30 rounded px-3 py-2 text-xs"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-outline/15">
                <button
                  type="button"
                  onClick={() => setEditingBanner(null)}
                  className="px-4 py-2 text-xs border border-outline/35 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs bg-primary text-on-primary rounded font-medium hover:opacity-90"
                >
                  Save Banner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <footer className="bg-surface-container border-t border-outline/20 mt-auto">
        <div className="flex flex-col md:flex-row justify-between items-center w-full px-6 py-6 max-w-7xl mx-auto gap-4 text-xs text-on-surface-variant">
          <span className="font-serif text-base font-bold text-primary tracking-wider">
            ZEHRA MODEST Admin
          </span>
          <span>© 2026 ZEHRA MODEST. All Rights Reserved.</span>
        </div>
      </footer>
    </div>
  );
};
