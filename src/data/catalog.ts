import { Banner, CurrencyCode, Product, ProductReview } from '../types';

// Local bundled assets copied from Stitch design exports (guaranteed offline/sandbox fallback)
export const LOCAL_ASSETS = {
  logo: '/src/assets/images/zehra_logo.png',
  heroBanner: '/src/assets/images/hero_banner.png',
  taupeHijab: '/src/assets/images/product_taupe_hijab.png',
};

// Hotlinked Stitch design image URLs (from design/*.html) with local fallbacks
export const STITCH_IMAGES = {
  hero: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDc345E-15fClxkCZzAKruj8rV5sTkhNOUVQPXRABLT9EUwGdDYJCWpBZRfY2YOVSbOF4Fl4umfUrGQcqqLqdRFWJ5EfH_P3GGnc8FMfdxjEHFY383dJ0VNL_xM4BZkKUPxKfLUQFcRfL2mFOU51yavR5osHGyCPv9YYD_-Ml34rzEF_ZxJUPbEF5AjPzwaVfkyNHkxJlzzflBtrSo_y3DIW40WJ9j3EOUAhMp0WCps',
  taupeHijab: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDZnpEL-Qt68JrLGS60fsBnZ4xMyN-jMXpjXZbUyb7CUOPx0kChr_KvcNtU2M6RP-7uPCSOD4jOk-7P3SQ-GXWmr0i1qpuoFejTP267GzmsUyT4qMelm5Rg-XU3pVRH3DWk1BKCelXPuIniTWwDZbJZPFFTrdn6fF4y4quVTKrG9xYVm8zlNrbwDGn9W5pVw5TFR9hpapeNCJeRVsR_kFsXMQCXyVAPIFIgKmR1DMxl',
  blackNiqab: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCq4cfn_Huk9I-9GQeCxriMJwm5Mx2-iK7rvTXHQpIhcyT4Avnshg4KNVuAESUYSNtJgkQkfF6eHDXvCNq2YSWoTIDvH6U1TJVJ48giPp9FKRRiK8IfgfsxJkZeumyybT5JLy7nXAqGPZX6Ghi2u0eHWjQ5fz4NzAM-nIuiFs3OpTOWKs3gWtZaNaGGQWaof0cLeiIMChDvJmrBxgYAC_5nP25Xpw0m5Ueol_zTK4IR',
  beigeStoles: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDm44eKTci-nWJsTOxX2SEdBQFPhxS-nVfJaPx-8gjduDULduvx2B5jvKXoHSRW3YqmW3n_7nc72pxQhYF7s2B4uXpNOoI0bqp8Kby7bdncXaMexD1T_kr4pEt_5rqcXF2gI_GUSt-DpyjM_A1P-su_Q7_T-r1tw6Q4kHs1uNltzr2KzfEgq51VJDVIjNH15g9R2pTGeq9s0-7whDAvbmgKqyZt6XCu2TmqbDplTAYP',
  accessories: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAL28W7QHw1D1sew3SdcYGrGcAB1k9Pw0VOnSTofQSUfCk27yht7zeN4Q5fCzgKgk_2Onn8ArzBe_ie5gLZgBar0YiI7nZqfLRLIdu4o_bHxspJUtI0Z1DzEf3w4tgP26caSgFVhW-DqEqZdfi0BVIudM4bvlfGj-w2MN4K0U6g-TPv2voJVTPu3V1yXgN3mSaJs7pDNEObpKNw84Kd9dBGbn7_n0HzZ-04BbTfowOf',
  ivoryFabric: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCV1pxN7DmnrEKNYcs8URJv0OO8rvAfnG54PqAKldTmG-OE0nyphHHMD4KpaRIAodaabcC9fcUGIwttWm3IsxdYec1AWH67iP--IiOS9mtYpPRVZ5JXONiyeFYb5FRtxYKoUPmmOlmRm_KuDcW5s6tgb3stSIEUXiRVTulnEAX_5-B60dbn9yQQkv4J4jbcCvyOQzuXW2RvNuUNhiUsj5zExY1qABL7PxMlRJbo218A',
  blackFabric: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAjgz3yX85U7nZZfQcEDouSj-A9-r587qrJcIKjcXtDEzC1txbgS0OhR4SpRnKTNenl28dY4AZdTcXHtXTh-EZ-UG2Gme_F9ZKog0gy4flaJhN5DgHyBszozQ6tE3CIR5QYsCcAigZaxqHfc7XH9CBnicfWye2jKN8Rz5BO8BRCvTpYWWBP9O4d3Rxf6-y2q0tZZlFAA7wFAxcskuWFLc98dsYCQmsAVsqe3riz1dka',
  silkAbaya: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBmiOvRXgAWn9u2MRpG8QETdbRSNP7ydgxfDK-8VxeoB6t_VDENDlDBW5L4KIYTmB0DB7_2vQfLDxCSQhq5Tow0jOCxUSCMvtTQSNh9JR6VDJGSZZMW_ZzaCFJ1dLUFj3LH4_siBHWGdcsKOm-GsEGWV_yd9w_D6WVZlIlMiYQnyAIZLN3OKOZJ9r_3rXrnKLsuy8yZa-NaTL-BetG2aPxz2bwv064UWYzLXtPBdBwI',
  goldKaftan: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC5Kep8eY4IKU4x5I1CsPEpDGlwm_e03_U9TrNaet_3HOrYGhwy8USbVzb0cFB8z5kPjM_9GHKvjPUvW26CeteY8KbvhapKxJ-DyFWAFxby8HP8p1wO_nFUmfyI2TIbkHZvJGNTr82_zRueHGCyivm1Sp7SkSDjk4hLS_4NbThnfgGtDjCbhTDxBYCKRVweBWpFZwCcEtsSYLQVmxnrzkePGy0mp-NuLo7ALJ1NMHCi',
  ivoryAbaya: 'https://lh3.googleusercontent.com/aida-public/AB6AXuANzFkuIqcliJ9nHCQ2zQuyEnICfW4rHxmkToVK57_Ni18-STCHz2LvJ-13I8Cdevu0Kfg3uNG23qswvHQ7kW6h9ewqOXIExRv4fwwI3LpG2XyU39HbFO6mB0G8XFg7emukniNlXHoUmP0q2iDC-wHMpPBD-GhVcP4lVA6V0mw5EvTE01qgwiVXlcpGx6zei87xYyU2ReteRxGW-nfPrLT-DysgLV2AxsLUzs-ErBXV',
  pleatedCoord: 'https://lh3.googleusercontent.com/aida-public/AB6AXuALzfE6f-qwnBrhApvyy1yet0MBctfl5GL3k8usxLAxcm8BF4rpXzK3_KytzjZWxbpNJwKRJqDItaqrpjjKj_DGP84zMNhiwQCEV6ScFl33vBMchxtcJzL59GBhgdaEqYZyf51UD1BEu1F5STmFQ2-GEoZCZNjU7tT0ddS8l531LWdTzhsNuPq6E-V0H0UOTYqaFxXV8azc6sTOnQyKgzlSlXUhRYoQlJhDcMxn53hX',
  editorialDrape: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCeRoWI_DMAhJy8KvgcVG5Yua31B131JWSJO31S_nM7XOGUb8D9-HlQE_mDSOHufEKSZ7qIvpyRkvhRFFR9d94p4pXiQcNTXcOGMCk6GMetwYnO9to_qHWnqQ7iLshWZX3vJZBs-SLizY2s00OL6fV957At4uc311_WRyIUVOxwLvfsRURfHQjruzV1QknYpSvIJWiX4M0C62zIUG7-GMKAV9PLFfGvkb9D1vDd9i6C',
  upiQr: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDTBXWRH5XfxiIct3g7oDfuaBwc4D1Rt_kEkjDpNrurgksT3iomiuibWXOOxiK7ljsqDE0wZcdfVUvh83YAjsw_z64zi9Z5abpg2nUDl3Nxgyy6QQGM1Zezgv1zqfz1pzJlUtJYrEOGcQKhUdA7YHrEG9Zz8kvHafj4xyX4iTVAzfYIZHWEg4OF7OaklnlAFHN8cjVLqaBqgAzaDKwvDBeAPNF2udnT9-LYT984jNyB',
  magneticPins: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBVCyOLII-rb5nKoyr7s6VQDrlVoYTJkjgfveOdOWBR9tCdw_K9JTdbIN7hDqZhiOwntbNl3ARyPmf_H20knkzHHJ_SWjZnXRR27ESPe6bRCdY4u3qGWOzOzksE8r2RT4FbZjqRux2A6DZKUVR6mUCPExv6kAcPSr0Y2gXYYYcZUTldxX2J06m_JkrTwc1c1GCHjtl-9EPmkHxMHWPcoia5oQ_6a8ihJY078XrGfVfA',
  espressoStole: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCqXvBqgrUkT0aMgSdNYt9JDUcDV9WVDGoMcfiYv8_Vo9qpgPxe28rxgTa3zCd_BET8xGSumlQ4FAQAfdzp0E0zr6z3cNuAr_xHyGnXLgh_EJzFXBqK1d5btr56txfpz6pGxwKA3AZfcA3WyAzFTzpBu9ifGMRqubdh-pVGHWe7G467Q5g5-3MTrhfSLrJ8ND3L_JfHysCiZMaurp_NnCMxDAswYoapWXz4qSdm_YCF',
  velvetNiqab: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDOtT-rRNLBby3d4hKPFKPKsFrNLuc21AO4X__31q6oGepIIofmgNgPNZgLsxyKhMfnjqQcPrRpqierwEh2rltMCx3cjgnujevurLDzFCwSqVHNslmmknp9JETYKEDznQVBanzSfkfSOtiYUiV-GakpLic-bbTloI9EZ1jEO61Z-x-xTu09Nu0VQX5lD8Kka3yRJK15-_oO16NJaLdNtLGM0yE-Amn-f2XPz18gGsHB',
};

export const CURRENCY_CONFIG: Record<
  CurrencyCode,
  { symbol: string; rateFromInr: number; label: string; decimals: number }
> = {
  INR: { symbol: '₹', rateFromInr: 1, label: 'INR (₹)', decimals: 0 },
  USD: { symbol: '$', rateFromInr: 0.012, label: 'USD ($)', decimals: 2 },
  AED: { symbol: 'AED ', rateFromInr: 0.044, label: 'AED (د.إ)', decimals: 0 },
  EUR: { symbol: '€', rateFromInr: 0.011, label: 'EUR (€)', decimals: 2 },
  GBP: { symbol: '£', rateFromInr: 0.0095, label: 'GBP (£)', decimals: 2 },
};

export function formatPrice(amountInr: number, currency: CurrencyCode): string {
  const cfg = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.INR;
  const converted = amountInr * cfg.rateFromInr;
  if (currency === 'INR') {
    return `${cfg.symbol}${Math.round(converted).toLocaleString('en-IN')}`;
  }
  return `${cfg.symbol}${converted.toLocaleString('en-US', {
    minimumFractionDigits: cfg.decimals,
    maximumFractionDigits: cfg.decimals,
  })}`;
}

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'classic-black-hijab',
    title: 'Classic Black Hijab',
    sku: 'SKU-HIJ-001',
    category: 'Hijabs',
    subtitle: 'Signature Chiffon',
    description:
      'Lightweight, breathable and elegant chiffon hijab perfect for everyday wear. Crafted from premium breathable threads with a delicate micro-crinkle weave that provides natural grip and graceful, slip-resistant draping.',
    price: 299,
    originalPrice: 399,
    stock: 42,
    rating: 4.8,
    reviewCount: 2500,
    colors: [
      { name: 'Black', hex: '#1A1A1A' },
      { name: 'Taupe', hex: '#D4C5B9' },
      { name: 'Mocha', hex: '#8C7A6B' },
      { name: 'Rose', hex: '#E8C8C8' },
    ],
    sizes: ['One Size', 'Standard'],
    imageUrl: STITCH_IMAGES.blackFabric,
    fallbackImage: LOCAL_ASSETS.heroBanner,
    gallery: [
      STITCH_IMAGES.blackFabric,
      STITCH_IMAGES.taupeHijab,
      STITCH_IMAGES.ivoryFabric,
      STITCH_IMAGES.beigeStoles,
    ],
    badge: '25% OFF',
    featured: true,
  },
  {
    id: 'premium-chiffon-hijab',
    title: 'Beige Chiffon Hijab',
    sku: 'SKU-HIJ-002',
    category: 'Hijabs',
    subtitle: 'Classic Neutral',
    description:
      'Our bestselling Premium Chiffon Hijab in timeless warm taupe-beige. Meticulously finished with baby-hemmed edges for fluid movement, opaque coverage, and effortless elegance from morning meetings to evening gatherings.',
    price: 349,
    originalPrice: null,
    stock: 58,
    rating: 4.9,
    reviewCount: 1840,
    colors: [
      { name: 'Taupe', hex: '#D4C5B9' },
      { name: 'Black', hex: '#1A1A1A' },
      { name: 'Mocha', hex: '#8C7A6B' },
      { name: 'Rose', hex: '#E8C8C8' },
    ],
    sizes: ['One Size', 'Standard'],
    imageUrl: STITCH_IMAGES.taupeHijab,
    fallbackImage: LOCAL_ASSETS.taupeHijab,
    gallery: [
      STITCH_IMAGES.taupeHijab,
      STITCH_IMAGES.ivoryFabric,
      STITCH_IMAGES.beigeStoles,
      LOCAL_ASSETS.taupeHijab,
    ],
    badge: null,
    featured: true,
  },
  {
    id: 'georgette-hijab',
    title: 'Georgette Hijab',
    sku: 'SKU-HIJ-003',
    category: 'Hijabs',
    subtitle: 'Textured Elegance',
    description:
      'Woven from fine crepe georgette with a subtle matte finish and structured flow. Breathable for warm climates while maintaining refined volume and crisp folds all day.',
    price: 349,
    originalPrice: null,
    stock: 31,
    rating: 4.7,
    reviewCount: 920,
    colors: [
      { name: 'Mocha', hex: '#8C7A6B' },
      { name: 'Champagne', hex: '#D4C5B9' },
      { name: 'Espresso', hex: '#584323' },
    ],
    sizes: ['Standard'],
    imageUrl: STITCH_IMAGES.beigeStoles,
    fallbackImage: LOCAL_ASSETS.taupeHijab,
    gallery: [STITCH_IMAGES.beigeStoles, STITCH_IMAGES.ivoryFabric, STITCH_IMAGES.taupeHijab],
    badge: null,
    featured: true,
  },
  {
    id: 'modal-hijab',
    title: 'Modal Hijab',
    sku: 'SKU-HIJ-004',
    category: 'Hijabs',
    subtitle: 'Everyday Comfort',
    description:
      'Feather-soft beechwood modal hijab in warm ivory. Ultra-airy, naturally cooling, and prized for its luminous matte drape and all-season versatility.',
    price: 399,
    originalPrice: null,
    stock: 46,
    rating: 5.0,
    reviewCount: 640,
    colors: [
      { name: 'Warm Ivory', hex: '#EAE2D7' },
      { name: 'Taupe', hex: '#D4C5B9' },
      { name: 'Midnight Noir', hex: '#1A1A1A' },
    ],
    sizes: ['One Size'],
    imageUrl: STITCH_IMAGES.ivoryFabric,
    fallbackImage: LOCAL_ASSETS.taupeHijab,
    gallery: [STITCH_IMAGES.ivoryFabric, STITCH_IMAGES.taupeHijab, STITCH_IMAGES.beigeStoles],
    badge: 'Bestseller',
    featured: true,
  },
  {
    id: 'royal-georgette-stole',
    title: 'Royal Georgette Stole',
    sku: 'SKU-STO-004',
    category: 'Stoles',
    subtitle: 'Hand-Finished Border',
    description:
      'A generous espresso-brown georgette stole with delicate hand-rolled edges. Designed to layer gracefully over abayas, tailored coats, or evening ensembles.',
    price: 1299,
    originalPrice: 1599,
    stock: 3,
    rating: 4.8,
    reviewCount: 312,
    colors: [
      { name: 'Espresso', hex: '#584323' },
      { name: 'Champagne', hex: '#D4C5B9' },
    ],
    sizes: ['Standard'],
    imageUrl: STITCH_IMAGES.espressoStole,
    fallbackImage: LOCAL_ASSETS.taupeHijab,
    gallery: [STITCH_IMAGES.espressoStole, STITCH_IMAGES.beigeStoles],
    badge: 'Low Stock',
    featured: false,
  },
  {
    id: 'velvet-touch-niqab',
    title: 'Velvet Touch Breathable Niqab',
    sku: 'SKU-NIQ-012',
    category: 'Niqabs',
    subtitle: 'Ultra-Soft Korean Chiffon',
    description:
      'Designed for effortless breathability and serene coverage. Crafted from ultra-soft jet-black micro-chiffon with adjustable tie-back straps and clean reinforced edge stitching.',
    price: 599,
    originalPrice: 749,
    stock: 18,
    rating: 4.9,
    reviewCount: 540,
    colors: [{ name: 'Midnight Black', hex: '#1A1A1A' }],
    sizes: ['Adjustable'],
    imageUrl: STITCH_IMAGES.blackNiqab,
    fallbackImage: LOCAL_ASSETS.heroBanner,
    gallery: [STITCH_IMAGES.blackNiqab, STITCH_IMAGES.velvetNiqab],
    badge: '20% OFF',
    featured: false,
  },
  {
    id: 'aura-gold-pin-set',
    title: 'Aura Gold Magnetic Pin Set',
    sku: 'SKU-ACC-099',
    category: 'Accessories',
    subtitle: 'Snag-Free Pack of 4',
    description:
      'Brushed 18k gold-toned magnetic hijab pins engineered with high-hold neodymium cores. Secures delicate silk, satin, and chiffon fabrics without leaving pinholes or snags.',
    price: 499,
    originalPrice: null,
    stock: 120,
    rating: 4.9,
    reviewCount: 1120,
    colors: [
      { name: 'Brushed Gold', hex: '#C5A880' },
      { name: 'Matte Black', hex: '#1A1A1A' },
    ],
    sizes: ['Pack of 4'],
    imageUrl: STITCH_IMAGES.magneticPins,
    fallbackImage: LOCAL_ASSETS.taupeHijab,
    gallery: [STITCH_IMAGES.magneticPins, STITCH_IMAGES.accessories],
    badge: 'Essential',
    featured: false,
  },
  {
    id: 'noor-silk-abaya',
    title: 'Noor Silk Abaya Dress',
    sku: 'SKU-ABA-015',
    category: 'Abayas',
    subtitle: 'Tailored Minimalist Silhouette',
    description:
      'An architectural floor-length modest abaya in fluid midnight-black silk crepe. Features concealed side pockets, gently tapered cuffs, and a matching chiffon sheila.',
    price: 6499,
    originalPrice: 7999,
    stock: 14,
    rating: 4.9,
    reviewCount: 285,
    colors: [
      { name: 'Midnight Black', hex: '#1A1A1A' },
      { name: 'Warm Ivory', hex: '#EAE2D7' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    imageUrl: STITCH_IMAGES.silkAbaya,
    fallbackImage: LOCAL_ASSETS.heroBanner,
    gallery: [STITCH_IMAGES.silkAbaya, STITCH_IMAGES.ivoryAbaya],
    badge: 'New Arrival',
    featured: false,
  },
  {
    id: 'seraphina-gold-kaftan',
    title: 'Seraphina Gold Kaftan',
    sku: 'SKU-KAF-021',
    category: 'Kaftans',
    subtitle: 'Soft Gold Couture',
    description:
      'Luminous champagne-gold kaftan enriched with understated tonal embroidery along the neckline and sleeves. Cut for graceful volume during festive occasions and evening receptions.',
    price: 8999,
    originalPrice: null,
    stock: 9,
    rating: 5.0,
    reviewCount: 142,
    colors: [{ name: 'Soft Gold', hex: '#D6BF9A' }],
    sizes: ['S', 'M', 'L'],
    imageUrl: STITCH_IMAGES.goldKaftan,
    fallbackImage: LOCAL_ASSETS.taupeHijab,
    gallery: [STITCH_IMAGES.goldKaftan, STITCH_IMAGES.editorialDrape],
    badge: 'Limited Edition',
    featured: false,
  },
  {
    id: 'zahra-pleated-coord',
    title: 'Zahra Pleated Co-ord',
    sku: 'SKU-CRD-008',
    category: 'Co-ords',
    subtitle: 'Two-Piece Lounge & Travel',
    description:
      'Contemporary two-piece modest tunic and wide-leg trouser set in warm ivory micro-pleated crepe. Wrinkle-resistant, breathable, and tailored for elevated everyday dressing.',
    price: 4999,
    originalPrice: 5799,
    stock: 16,
    rating: 4.8,
    reviewCount: 198,
    colors: [
      { name: 'Warm Ivory', hex: '#EAE2D7' },
      { name: 'Taupe', hex: '#D4C5B9' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    imageUrl: STITCH_IMAGES.pleatedCoord,
    fallbackImage: LOCAL_ASSETS.taupeHijab,
    gallery: [STITCH_IMAGES.pleatedCoord, STITCH_IMAGES.ivoryAbaya],
    badge: 'Exclusive',
    featured: false,
  },
];

export const DEFAULT_REVIEWS: ProductReview[] = [
  {
    id: 'rev-1',
    productId: 'classic-black-hijab',
    userId: 'verified-1',
    authorName: 'Amina K.',
    rating: 5,
    comment:
      'Absolute perfection! The color is stunning and matches everything in my wardrobe. It stays in place all day without needing constant adjustment. Will definitely be buying more colors.',
    verifiedBuyer: true,
    createdAtLabel: '2 days ago',
  },
  {
    id: 'rev-2',
    productId: 'classic-black-hijab',
    userId: 'verified-2',
    authorName: 'Fatima Z.',
    rating: 5,
    comment:
      'The quality of this chiffon is unmatched. Lightweight yet completely non-see-through when layered properly. Packaging was gorgeous too, felt like opening a luxury gift.',
    verifiedBuyer: true,
    createdAtLabel: '1 week ago',
  },
];

export const INITIAL_BANNERS: Banner[] = [
  {
    id: 'hero',
    slot: 'hero',
    kicker: 'Autumn / Winter 2026',
    headline: 'Elegance in Modesty',
    subheadline: 'Discover premium hijabs, niqabs and more at ZEHRA MODEST.',
    ctaLabel: 'Shop Now',
    imageUrl: STITCH_IMAGES.hero,
    active: true,
  },
  {
    id: 'new_arrivals',
    slot: 'new_arrivals',
    kicker: 'New Season',
    headline: 'New Arrivals',
    subheadline:
      'Step into elegance with our latest curated drops designed for the modern modest woman.',
    ctaLabel: 'Explore Collection',
    imageUrl: STITCH_IMAGES.ivoryFabric,
    active: true,
  },
  {
    id: 'editorial',
    slot: 'editorial',
    kicker: 'Craftsmanship',
    headline: 'The Art of Modest Drapery',
    subheadline:
      'Discover the heritage and meticulous attention to detail behind every ZEHRA MODEST creation.',
    ctaLabel: 'Read Our Story',
    imageUrl: STITCH_IMAGES.editorialDrape,
    active: true,
  },
];

export const COLLECTION_TILES = [
  {
    title: 'Hijabs',
    category: 'Hijabs' as const,
    imageUrl: STITCH_IMAGES.taupeHijab,
    fallbackImage: LOCAL_ASSETS.taupeHijab,
    description: 'Breathable chiffon, modal, and georgette drapes',
  },
  {
    title: 'Niqabs',
    category: 'Niqabs' as const,
    imageUrl: STITCH_IMAGES.blackNiqab,
    fallbackImage: LOCAL_ASSETS.heroBanner,
    description: 'Airy, ultra-soft everyday & occasion layers',
  },
  {
    title: 'Stoles & Scarves',
    category: 'Stoles' as const,
    imageUrl: STITCH_IMAGES.beigeStoles,
    fallbackImage: LOCAL_ASSETS.taupeHijab,
    description: 'Hand-rolled silk and crepe statement wraps',
  },
  {
    title: 'Accessories',
    category: 'Accessories' as const,
    imageUrl: STITCH_IMAGES.accessories,
    fallbackImage: LOCAL_ASSETS.taupeHijab,
    description: 'Snag-free magnetic pins, brooches & underscarves',
  },
];

export const PROMO_CODES: Record<string, { percent: number; label: string }> = {
  ZEHRA10: { percent: 10, label: '10% Welcome Discount' },
  MODEST15: { percent: 15, label: '15% Boutique Privilege' },
};

export const FREE_SHIPPING_THRESHOLD_INR = 999;
export const STANDARD_SHIPPING_INR = 99;
export const GST_RATE = 0.05;
