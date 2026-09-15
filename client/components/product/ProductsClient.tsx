'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { productsApi } from '@/lib/api';
import { useCart } from '@/context/CartContext';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import ThreeDTilt from '@/components/common/ThreeDTilt';
import { Reveal, StaggerGrid } from '@/components/motion';

interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: string;
  stock: number;
  sizes: string[];
  colors: string[];
  is_active: boolean;
  images: any[];
  main_image_url: string;
  category_name?: string;
  category?: number;
  created_at?: string;
}

interface Category {
  id: number;
  name: string;
  slug: string;
  product_count?: number;
}

const AVAILABLE_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];

const POPULAR_COLORS = [
  { name: 'Black', hex: '#000000' },
  { name: 'White', hex: '#FFFFFF', border: true },
  { name: 'Navy', hex: '#001F3F' },
  { name: 'Blue', hex: '#0074D9' },
  { name: 'Grey', hex: '#AAAAAA' },
  { name: 'Beige', hex: '#F5F5DC', border: true },
  { name: 'Brown', hex: '#8B4513' },
  { name: 'Green', hex: '#2ECC40' },
  { name: 'Red', hex: '#FF4136' },
];

const MAX_CATALOG_PRICE = 50000;
const PAGE_SIZE = 12;

export default function ProductsClient() {
  const { t } = useTranslation();
  const { addToCart } = useCart();

  // State
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [maxPrice, setMaxPrice] = useState(MAX_CATALOG_PRICE);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('-created_at');
  const [currentPage, setCurrentPage] = useState(1);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Quick size picker modal for cards
  const [quickPickProduct, setQuickPickProduct] = useState<Product | null>(null);
  const [quickSize, setQuickSize] = useState('');
  const [quickColor, setQuickColor] = useState('');

  // Fetch data
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {
        page: currentPage,
        page_size: PAGE_SIZE,
        ordering: sortBy,
      };

      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }
      if (selectedCategory) {
        params.category__slug = selectedCategory;
      }
      if (selectedSize) {
        params.size = selectedSize;
      }
      if (selectedColor) {
        params.color = selectedColor;
      }
      if (maxPrice < MAX_CATALOG_PRICE) {
        params.max_price = maxPrice;
      }
      if (inStockOnly) {
        params.in_stock = true;
      }

      const [productsData, categoriesData] = await Promise.all([
        productsApi.getAll(params),
        categories.length === 0 ? productsApi.getCategories() : Promise.resolve(categories),
      ]);

      setProducts(productsData.results || []);
      setTotalCount(productsData.count || 0);

      if (categories.length === 0 && categoriesData) {
        setCategories(categoriesData);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error(t('products.errorLoading') || 'Error loading products. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [
    currentPage,
    sortBy,
    searchQuery,
    selectedCategory,
    selectedSize,
    selectedColor,
    maxPrice,
    inStockOnly,
    categories.length,
    t,
  ]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Reset page when filters change
  const handleFilterChange = (setter: () => void) => {
    setter();
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedSize('');
    setSelectedColor('');
    setMaxPrice(MAX_CATALOG_PRICE);
    setInStockOnly(false);
    setSortBy('-created_at');
    setCurrentPage(1);
  };

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (selectedCategory) count++;
    if (selectedSize) count++;
    if (selectedColor) count++;
    if (maxPrice < MAX_CATALOG_PRICE) count++;
    if (inStockOnly) count++;
    if (searchQuery.trim()) count++;
    return count;
  }, [selectedCategory, selectedSize, selectedColor, maxPrice, inStockOnly, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages || newPage === currentPage) return;
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatDA = (amount: number | string): string => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return isNaN(num) ? '0 DZD' : `${Math.round(num).toLocaleString()} DZD`;
  };

  const handleQuickAddToCart = (product: Product) => {
    // If product has sizes, open quick picker
    if (product.sizes && product.sizes.length > 0) {
      setQuickPickProduct(product);
      setQuickSize(product.sizes[0] || '');
      setQuickColor(product.colors?.[0] || '');
    } else {
      addToCart(product.id, 1, '', product.colors?.[0] || '');
    }
  };

  const handleConfirmQuickAdd = () => {
    if (!quickPickProduct) return;
    if (quickPickProduct.sizes?.length && !quickSize) {
      toast.error('Please select a size');
      return;
    }
    addToCart(quickPickProduct.id, 1, quickSize, quickColor);
    setQuickPickProduct(null);
  };

  return (
    <div className="min-h-screen bg-background pb-16">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-primary/10 via-surface-variant/30 to-primary/5 border-b border-outline-variant/30">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-8 md:py-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <Reveal className="max-w-xl">
              <span className="text-xs uppercase tracking-widest font-bold text-primary mb-2 block">
                Brothers Shop Collection
              </span>
              <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface font-extrabold tracking-normal mb-2">
                {t('products.title') || 'Premium Menswear'}
              </h1>
              <p className="font-body-md text-on-surface-variant text-sm md:text-base">
                {t('products.subtitle') ||
                  'Explore our latest arrivals crafted with unmatched comfort, durability, and modern style.'}
              </p>
            </Reveal>

            {/* Search Box in Header */}
            <div className="w-full md:w-80">
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px]">
                  search
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleFilterChange(() => setSearchQuery(e.target.value))}
                  placeholder={t('nav.search') || 'Search clothing...'}
                  className="w-full pl-10 pr-10 py-3 bg-surface-container-lowest border border-outline-variant/50 rounded-full font-label-md text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent shadow-sm"
                />
                {searchQuery && (
                  <button
                    onClick={() => handleFilterChange(() => setSearchQuery(''))}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface"
                  >
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Category Pills Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 mt-8 pt-4 border-t border-outline-variant/30 scrollbar-none">
            <button
              onClick={() => handleFilterChange(() => setSelectedCategory(''))}
              className={`px-5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                !selectedCategory
                  ? 'bg-primary text-on-primary shadow-md scale-105'
                  : 'bg-surface-container-lowest text-on-surface border border-outline-variant/40 hover:border-primary/60 hover:text-primary'
              }`}
            >
              {t('products.allProducts') || 'All Collections'}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() =>
                  handleFilterChange(() =>
                    setSelectedCategory(selectedCategory === cat.slug ? '' : cat.slug)
                  )
                }
                className={`px-5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat.slug
                    ? 'bg-primary text-on-primary shadow-md scale-105'
                    : 'bg-surface-container-lowest text-on-surface border border-outline-variant/40 hover:border-primary/60 hover:text-primary'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-8">
        {/* Controls Bar: Active Filters Count, Sort Dropdown & Mobile Filter Button */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 bg-surface-container-lowest p-4 rounded-2xl border border-outline-variant/30 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsFilterOpen(true)}
              className="lg:hidden flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-xl font-label-md text-xs font-bold shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]">tune</span>
              {t('products.filter') || 'Filters'}
              {activeFiltersCount > 0 && (
                <span className="w-5 h-5 bg-white text-primary rounded-full text-[11px] flex items-center justify-center font-bold">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            <span className="text-xs sm:text-sm text-on-surface-variant font-medium">
              {loading ? (
                'Finding matching products...'
              ) : (
                <>
                  Showing <strong className="text-on-surface">{products.length}</strong> of{' '}
                  <strong className="text-on-surface">{totalCount}</strong> products
                </>
              )}
            </span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <label
              htmlFor="sort-select"
              className="text-xs text-outline font-medium hidden sm:inline"
            >
              {t('products.sortBy') || 'Sort by'}:
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => handleFilterChange(() => setSortBy(e.target.value))}
              className="px-4 py-2 bg-surface-container-low border border-outline-variant/50 rounded-xl font-label-md text-xs font-semibold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
            >
              <option value="-created_at">{t('products.newest') || 'Newest Arrivals'}</option>
              <option value="price">{t('products.priceLowHigh') || 'Price: Low to High'}</option>
              <option value="-price">{t('products.priceHighLow') || 'Price: High to Low'}</option>
              <option value="name">{t('products.nameAZ') || 'Name: A to Z'}</option>
            </select>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeFiltersCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-6 p-3 bg-surface-container-low/60 rounded-xl border border-outline-variant/30">
            <span className="text-xs font-bold text-outline uppercase tracking-wider mr-1">
              Active:
            </span>

            {selectedCategory && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface-container-lowest border border-outline-variant/40 rounded-full text-xs font-medium text-on-surface shadow-xs">
                Category:{' '}
                {categories.find((c) => c.slug === selectedCategory)?.name || selectedCategory}
                <button
                  onClick={() => handleFilterChange(() => setSelectedCategory(''))}
                  className="text-outline hover:text-error"
                >
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              </span>
            )}

            {selectedSize && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface-container-lowest border border-outline-variant/40 rounded-full text-xs font-medium text-on-surface shadow-xs">
                Size: {selectedSize}
                <button
                  onClick={() => handleFilterChange(() => setSelectedSize(''))}
                  className="text-outline hover:text-error"
                >
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              </span>
            )}

            {selectedColor && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface-container-lowest border border-outline-variant/40 rounded-full text-xs font-medium text-on-surface shadow-xs">
                Color: {selectedColor}
                <button
                  onClick={() => handleFilterChange(() => setSelectedColor(''))}
                  className="text-outline hover:text-error"
                >
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              </span>
            )}

            {maxPrice < MAX_CATALOG_PRICE && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface-container-lowest border border-outline-variant/40 rounded-full text-xs font-medium text-on-surface shadow-xs">
                Max: {formatDA(maxPrice)}
                <button
                  onClick={() => handleFilterChange(() => setMaxPrice(MAX_CATALOG_PRICE))}
                  className="text-outline hover:text-error"
                >
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              </span>
            )}

            {inStockOnly && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface-container-lowest border border-outline-variant/40 rounded-full text-xs font-medium text-on-surface shadow-xs">
                In Stock Only
                <button
                  onClick={() => handleFilterChange(() => setInStockOnly(false))}
                  className="text-outline hover:text-error"
                >
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              </span>
            )}

            {searchQuery && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface-container-lowest border border-outline-variant/40 rounded-full text-xs font-medium text-on-surface shadow-xs">
                Search: &quot;{searchQuery}&quot;
                <button
                  onClick={() => handleFilterChange(() => setSearchQuery(''))}
                  className="text-outline hover:text-error"
                >
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              </span>
            )}

            <button
              onClick={resetFilters}
              className="text-xs font-bold text-primary hover:underline ml-auto"
            >
              {t('products.resetFilters') || 'Clear all'}
            </button>
          </div>
        )}

        {/* Layout: Sidebar + Grid */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Desktop Sidebar Filter */}
          <aside className="hidden lg:block w-72 flex-shrink-0 bg-surface-container-lowest rounded-3xl p-6 border border-outline-variant/30 shadow-sm space-y-8 sticky top-24">
            <div className="flex items-center justify-between pb-4 border-b border-outline-variant/30">
              <h3 className="font-title-lg text-title-lg font-bold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">tune</span>
                {t('products.filter') || 'Filters'}
              </h3>
              {activeFiltersCount > 0 && (
                <button
                  onClick={resetFilters}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  {t('products.resetFilters') || 'Reset'}
                </button>
              )}
            </div>

            {/* Categories */}
            <div>
              <h4 className="text-xs font-bold text-outline uppercase tracking-wider mb-3">
                {t('products.categories') || 'Categories'}
              </h4>
              <div className="space-y-2">
                <button
                  onClick={() => handleFilterChange(() => setSelectedCategory(''))}
                  className={`w-full flex items-center justify-between text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                    !selectedCategory
                      ? 'bg-primary/10 text-primary font-bold'
                      : 'text-on-surface hover:bg-surface-container-low'
                  }`}
                >
                  <span>{t('products.allProducts') || 'All Products'}</span>
                  <span className="text-xs opacity-70">{totalCount}</span>
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() =>
                      handleFilterChange(() =>
                        setSelectedCategory(selectedCategory === cat.slug ? '' : cat.slug)
                      )
                    }
                    className={`w-full flex items-center justify-between text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                      selectedCategory === cat.slug
                        ? 'bg-primary/10 text-primary font-bold'
                        : 'text-on-surface hover:bg-surface-container-low'
                    }`}
                  >
                    <span>{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Size Filter */}
            <div>
              <h4 className="text-xs font-bold text-outline uppercase tracking-wider mb-3">
                {t('products.size') || 'Sizes'}
              </h4>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_SIZES.map((size) => (
                  <button
                    key={size}
                    onClick={() =>
                      handleFilterChange(() => setSelectedSize(selectedSize === size ? '' : size))
                    }
                    className={`min-w-[40px] h-10 px-2 rounded-xl text-xs font-bold transition-all ${
                      selectedSize === size
                        ? 'bg-primary text-on-primary shadow-md scale-105'
                        : 'bg-surface-container-low text-on-surface border border-outline-variant/40 hover:border-primary'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Filter */}
            <div>
              <h4 className="text-xs font-bold text-outline uppercase tracking-wider mb-3">
                {t('products.color') || 'Colors'}
              </h4>
              <div className="flex flex-wrap gap-2.5">
                {POPULAR_COLORS.map((col) => (
                  <button
                    key={col.name}
                    onClick={() =>
                      handleFilterChange(() =>
                        setSelectedColor(selectedColor === col.name ? '' : col.name)
                      )
                    }
                    className={`group relative w-7 h-7 rounded-full transition-all flex items-center justify-center ${
                      col.border ? 'border border-outline-variant/80' : ''
                    } ${
                      selectedColor === col.name
                        ? 'ring-2 ring-primary ring-offset-2 scale-110'
                        : 'hover:scale-110'
                    }`}
                    style={{ backgroundColor: col.hex }}
                    title={col.name}
                  >
                    {selectedColor === col.name && (
                      <span
                        className={`material-symbols-outlined text-[14px] ${
                          col.name === 'White' || col.name === 'Beige' ? 'text-black' : 'text-white'
                        }`}
                      >
                        check
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range Slider */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-bold text-outline uppercase tracking-wider">
                  {t('products.priceRange') || 'Max Price'}
                </h4>
                <span className="text-xs font-bold text-primary">{formatDA(maxPrice)}</span>
              </div>
              <input
                type="range"
                min="1000"
                max={MAX_CATALOG_PRICE}
                step="500"
                value={maxPrice}
                onChange={(e) => handleFilterChange(() => setMaxPrice(parseInt(e.target.value)))}
                className="w-full h-2 bg-surface-container-low rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <div className="flex justify-between text-[11px] text-outline mt-1 font-semibold">
                <span>1,000 DZD</span>
                <span>50,000 DZD</span>
              </div>
            </div>

            {/* In-Stock Toggle */}
            <div className="pt-2 border-t border-outline-variant/30">
              <label className="flex items-center justify-between cursor-pointer group">
                <span className="text-sm font-medium text-on-surface group-hover:text-primary transition-colors">
                  {t('products.inStockOnly') || 'In Stock Only'}
                </span>
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => handleFilterChange(() => setInStockOnly(e.target.checked))}
                  className="sr-only"
                />
                <div
                  className={`w-11 h-6 rounded-full transition-colors relative ${
                    inStockOnly
                      ? 'bg-primary'
                      : 'bg-surface-container-low border border-outline-variant/60'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                      inStockOnly ? 'left-6' : 'left-1'
                    }`}
                  />
                </div>
              </label>
            </div>
          </aside>

          {/* Product Grid */}
          <main className="flex-1 min-w-0 w-full">
            {loading ? (
              /* Shimmer Skeletons */
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-3 gap-4 md:gap-6">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-surface-container-lowest rounded-3xl p-3 sm:p-4 border border-outline-variant/30 animate-pulse space-y-3"
                  >
                    <div className="w-full aspect-[3/4] bg-surface-container-low rounded-2xl" />
                    <div className="h-4 bg-surface-container-low rounded-md w-3/4" />
                    <div className="h-4 bg-surface-container-low rounded-md w-1/2" />
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              /* Empty Results State */
              <div className="bg-surface-container-lowest rounded-3xl p-12 text-center border border-outline-variant/30 shadow-sm max-w-lg mx-auto my-8">
                <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="material-symbols-outlined text-4xl">search_off</span>
                </div>
                <h3 className="font-headline-sm text-lg font-bold text-on-surface mb-2">
                  {t('products.noProducts') || 'No products found'}
                </h3>
                <p className="font-body-md text-sm text-on-surface-variant mb-6 leading-relaxed">
                  {t('products.noProductsHint') ||
                    'Try adjusting your search criteria, widening the price range, or clearing active filters.'}
                </p>
                <button
                  onClick={resetFilters}
                  className="px-6 py-2.5 bg-primary text-on-primary rounded-full font-label-md text-xs font-bold shadow-md hover:bg-primary/90 transition-all"
                >
                  {t('products.resetFilters') || 'Clear All Filters'}
                </button>
              </div>
            ) : (
              /* Product Cards Grid */
              <StaggerGrid
                key={`${currentPage}-${selectedCategory}-${sortBy}-${searchQuery}`}
                className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-3 gap-4 md:gap-6"
              >
                {products.map((product) => {
                  const isSoldOut = product.stock <= 0;
                  const isLowStock = product.stock > 0 && product.stock <= 5;

                  return (
                    <ThreeDTilt
                      key={product.id}
                      className="rounded-3xl overflow-hidden"
                      maxTilt={10}
                      glareStrength={0.16}
                    >
                      <div className="group relative flex flex-col bg-surface-container-lowest rounded-3xl overflow-hidden border border-outline-variant/30 hover:border-primary/40 hover:shadow-xl transition-all duration-300">
                        {/* Image Container */}
                        <div className="relative w-full aspect-[3/4] bg-surface-container-low overflow-hidden">
                          <Link href={`/product/${product.slug}`} className="block w-full h-full">
                            {product.main_image_url ? (
                              <Image
                                src={product.main_image_url}
                                alt={product.name}
                                fill
                                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                                className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-outline">
                                <span className="material-symbols-outlined text-4xl">
                                  image_not_supported
                                </span>
                              </div>
                            )}
                          </Link>

                          {/* Badges */}
                          <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
                            {isSoldOut ? (
                              <span className="px-2.5 py-1 bg-error text-on-error text-[11px] font-bold rounded-full shadow-sm">
                                {t('products.soldOut') || 'Sold Out'}
                              </span>
                            ) : isLowStock ? (
                              <span className="px-2.5 py-1 bg-orange-600 text-white text-[11px] font-bold rounded-full shadow-sm">
                                {t('products.lowStock') || 'Low Stock'}
                              </span>
                            ) : null}
                          </div>

                          {/* Quick Add Button Overlay */}
                          <div className="absolute bottom-3 inset-x-3 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                            <button
                              onClick={() => handleQuickAddToCart(product)}
                              disabled={isSoldOut}
                              className={`w-full py-2.5 px-4 rounded-2xl font-label-md text-xs font-bold shadow-lg flex items-center justify-center gap-1.5 transition-all ${
                                isSoldOut
                                  ? 'bg-surface-container-low text-outline cursor-not-allowed'
                                  : 'bg-primary hover:bg-primary/95 text-on-primary active:scale-95'
                              }`}
                            >
                              <span className="material-symbols-outlined text-[18px]">
                                shopping_bag
                              </span>
                              {isSoldOut ? 'Out of stock' : 'Quick Add'}
                            </button>
                          </div>
                        </div>

                        {/* Info Container */}
                        <div className="p-4 flex-1 flex flex-col justify-between">
                          <div>
                            {product.category_name && (
                              <span className="text-[11px] uppercase tracking-wider text-outline font-semibold block mb-1">
                                {product.category_name}
                              </span>
                            )}
                            <Link href={`/product/${product.slug}`}>
                              <h3 className="font-title-lg text-sm sm:text-base font-bold text-on-surface group-hover:text-primary transition-colors line-clamp-1">
                                {product.name}
                              </h3>
                            </Link>
                          </div>

                          <div className="flex items-baseline justify-between mt-3 pt-2 border-t border-outline-variant/20">
                            <span className="font-headline-sm text-base sm:text-lg font-black text-primary">
                              {formatDA(product.price)}
                            </span>

                            {product.sizes && product.sizes.length > 0 && (
                              <span className="text-[11px] text-outline font-medium">
                                {product.sizes.length}{' '}
                                {product.sizes.length === 1 ? 'size' : 'sizes'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </ThreeDTilt>
                  );
                })}
              </StaggerGrid>
            )}

            {/* Pagination Controls */}
            {!loading && totalPages > 1 && (
              <div className="mt-12 flex flex-wrap items-center justify-center gap-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-4 py-2.5 rounded-full border border-outline-variant/40 text-on-surface bg-surface-container-lowest font-label-md text-xs font-bold hover:border-primary hover:text-primary transition-all disabled:opacity-40 disabled:hover:border-outline-variant/40"
                  aria-label="Previous page"
                >
                  <span className="material-symbols-outlined text-[18px] align-middle">
                    chevron_left
                  </span>
                  Previous
                </button>

                {Array.from({ length: totalPages }).map((_, i) => {
                  const pageNum = i + 1;
                  // Show pages around current
                  if (
                    pageNum === 1 ||
                    pageNum === totalPages ||
                    (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
                  ) {
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`w-10 h-10 rounded-full font-label-md text-xs font-bold transition-all ${
                          currentPage === pageNum
                            ? 'bg-primary text-on-primary shadow-md scale-105'
                            : 'bg-surface-container-lowest text-on-surface border border-outline-variant/40 hover:border-primary'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  }
                  if (pageNum === currentPage - 2 || pageNum === currentPage + 2) {
                    return (
                      <span key={pageNum} className="px-1 text-outline">
                        ...
                      </span>
                    );
                  }
                  return null;
                })}

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2.5 rounded-full border border-outline-variant/40 text-on-surface bg-surface-container-lowest font-label-md text-xs font-bold hover:border-primary hover:text-primary transition-all disabled:opacity-40 disabled:hover:border-outline-variant/40"
                  aria-label="Next page"
                >
                  Next
                  <span className="material-symbols-outlined text-[18px] align-middle">
                    chevron_right
                  </span>
                </button>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Slide-Over Filter Drawer */}
      {isFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs animate-fadeIn"
            onClick={() => setIsFilterOpen(false)}
          />

          {/* Drawer Content */}
          <div className="relative ml-auto w-full max-w-sm bg-surface-container-lowest h-full shadow-2xl p-6 overflow-y-auto flex flex-col justify-between animate-slideLeft z-10">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-outline-variant/30 mb-6">
                <h3 className="font-headline-sm text-lg font-bold text-on-surface">
                  {t('products.filter') || 'Filter Products'}
                </h3>
                <button
                  onClick={() => setIsFilterOpen(false)}
                  className="text-outline hover:text-on-surface p-1"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              {/* Drawer Filter Sections */}
              <div className="space-y-6">
                {/* Categories */}
                <div>
                  <h4 className="text-xs font-bold text-outline uppercase tracking-wider mb-2.5">
                    {t('products.categories') || 'Categories'}
                  </h4>
                  <div className="space-y-1.5">
                    <button
                      onClick={() => handleFilterChange(() => setSelectedCategory(''))}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold ${
                        !selectedCategory ? 'bg-primary/10 text-primary' : 'text-on-surface'
                      }`}
                    >
                      All Categories
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() =>
                          handleFilterChange(() =>
                            setSelectedCategory(selectedCategory === cat.slug ? '' : cat.slug)
                          )
                        }
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold ${
                          selectedCategory === cat.slug
                            ? 'bg-primary/10 text-primary'
                            : 'text-on-surface'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sizes */}
                <div>
                  <h4 className="text-xs font-bold text-outline uppercase tracking-wider mb-2.5">
                    {t('products.size') || 'Sizes'}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {AVAILABLE_SIZES.map((size) => (
                      <button
                        key={size}
                        onClick={() =>
                          handleFilterChange(() =>
                            setSelectedSize(selectedSize === size ? '' : size)
                          )
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                          selectedSize === size
                            ? 'bg-primary text-on-primary'
                            : 'bg-surface-container-low text-on-surface'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Colors */}
                <div>
                  <h4 className="text-xs font-bold text-outline uppercase tracking-wider mb-2.5">
                    {t('products.color') || 'Colors'}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {POPULAR_COLORS.map((col) => (
                      <button
                        key={col.name}
                        onClick={() =>
                          handleFilterChange(() =>
                            setSelectedColor(selectedColor === col.name ? '' : col.name)
                          )
                        }
                        className={`w-7 h-7 rounded-full flex items-center justify-center ${
                          col.border ? 'border border-outline-variant' : ''
                        } ${selectedColor === col.name ? 'ring-2 ring-primary ring-offset-2' : ''}`}
                        style={{ backgroundColor: col.hex }}
                      >
                        {selectedColor === col.name && (
                          <span
                            className={`material-symbols-outlined text-[14px] ${
                              col.name === 'White' || col.name === 'Beige'
                                ? 'text-black'
                                : 'text-white'
                            }`}
                          >
                            check
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price Slider */}
                <div>
                  <div className="flex justify-between text-xs font-bold mb-2">
                    <span className="text-outline uppercase">Max Price</span>
                    <span className="text-primary">{formatDA(maxPrice)}</span>
                  </div>
                  <input
                    type="range"
                    min="1000"
                    max={MAX_CATALOG_PRICE}
                    step="500"
                    value={maxPrice}
                    onChange={(e) =>
                      handleFilterChange(() => setMaxPrice(parseInt(e.target.value)))
                    }
                    className="w-full accent-primary"
                  />
                </div>

                {/* In Stock */}
                <div className="pt-2">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-sm font-medium text-on-surface">In Stock Only</span>
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={(e) => handleFilterChange(() => setInStockOnly(e.target.checked))}
                      className="w-4 h-4 text-primary rounded"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-6 border-t border-outline-variant/30 space-y-2">
              <button
                onClick={() => setIsFilterOpen(false)}
                className="w-full py-3 bg-primary text-on-primary rounded-full font-label-md text-xs font-bold shadow-md"
              >
                Show Results ({totalCount})
              </button>
              {activeFiltersCount > 0 && (
                <button
                  onClick={resetFilters}
                  className="w-full py-2.5 text-outline hover:text-error text-xs font-bold"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quick Size / Color Picker Modal */}
      {quickPickProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-surface-container-lowest max-w-sm w-full rounded-3xl p-6 shadow-2xl border border-outline-variant/40 animate-scaleUp">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant/30 mb-4">
              <h3 className="font-headline-sm text-base font-bold text-on-surface">
                Select Options
              </h3>
              <button
                onClick={() => setQuickPickProduct(null)}
                className="text-outline hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="flex items-center gap-3 mb-5">
              {quickPickProduct.main_image_url && (
                <Image
                  src={quickPickProduct.main_image_url}
                  alt={quickPickProduct.name}
                  width={56}
                  height={64}
                  className="w-14 h-16 object-cover rounded-xl bg-surface-container-low"
                />
              )}
              <div>
                <h4 className="font-title-lg text-sm font-bold text-on-surface line-clamp-1">
                  {quickPickProduct.name}
                </h4>
                <p className="text-xs font-bold text-primary mt-0.5">
                  {formatDA(quickPickProduct.price)}
                </p>
              </div>
            </div>

            {/* Size Options */}
            {quickPickProduct.sizes && quickPickProduct.sizes.length > 0 && (
              <div className="mb-4">
                <label className="text-xs font-bold text-outline uppercase tracking-wider block mb-2">
                  Select Size
                </label>
                <div className="flex flex-wrap gap-2">
                  {quickPickProduct.sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setQuickSize(s)}
                      className={`min-w-[38px] h-9 px-2 rounded-xl text-xs font-bold transition-all ${
                        quickSize === s
                          ? 'bg-primary text-on-primary shadow-sm'
                          : 'bg-surface-container-low text-on-surface border border-outline-variant/40'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Color Options */}
            {quickPickProduct.colors && quickPickProduct.colors.length > 0 && (
              <div className="mb-6">
                <label className="text-xs font-bold text-outline uppercase tracking-wider block mb-2">
                  Select Color
                </label>
                <div className="flex flex-wrap gap-2">
                  {quickPickProduct.colors.map((c) => (
                    <button
                      key={c}
                      onClick={() => setQuickColor(c)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                        quickColor === c
                          ? 'bg-on-surface text-surface shadow-sm'
                          : 'bg-surface-container-low text-on-surface border border-outline-variant/40'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={handleConfirmQuickAdd}
              className="w-full py-3 bg-primary hover:bg-primary/90 text-on-primary rounded-full font-label-md text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
              Add to Cart
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
