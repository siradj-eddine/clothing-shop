'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { productsApi } from '@/lib/api';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from './LanguageSwitcher';
import { Category } from '@/lib/types';

export default function Header() {
  const { t } = useTranslation();
  const { totalItems } = useCart();
  const { totalWishlistItems } = useWishlist();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isShopDropdownOpen, setIsShopDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [headerHeight, setHeaderHeight] = useState(96);
  const [isCategoriesExpanded, setIsCategoriesExpanded] = useState(false);

  const shopDropdownRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    productsApi.getCategories().then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (shopDropdownRef.current && !shopDropdownRef.current.contains(event.target as Node)) {
        setIsShopDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const node = headerRef.current;
    if (!node) return;

    const updateHeight = () => setHeaderHeight(node.offsetHeight);
    updateHeight();

    const observer = new ResizeObserver(updateHeight);
    observer.observe(node);
    window.addEventListener('resize', updateHeight);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateHeight);
    };
  }, []);

  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
      setIsCategoriesExpanded(false);
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMenuOpen]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setIsMenuOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/product?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
      setIsMenuOpen(false);
    }
  };

  const toggleShopDropdown = () => {
    setIsShopDropdownOpen(!isShopDropdownOpen);
  };

  const handleMobileNavClick = (path: string) => {
    setIsMenuOpen(false);
    router.push(path);
  };

  return (
    <>
      <header
        ref={headerRef}
        className="fixed top-0 w-full z-[100] bg-white shadow-md border-b border-outline"
      >
        {/* Top Bar - Announcement */}
        <div className="bg-navy text-ivory text-center py-2 px-2 text-xs md:text-sm font-medium tracking-wide uppercase">
          <span className="inline-flex items-center gap-2">
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
            {t('productDetail.freeShipping')}
          </span>
        </div>

        {/* Main Header */}
        <div className="flex items-center justify-between h-20 px-4 md:px-8 max-w-7xl mx-auto gap-4">
          {/* Left: Mobile Menu Button & Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden min-w-[40px] min-h-[40px] p-2 text-gray-700 hover:bg-gray-100 rounded-xl transition-all duration-200 flex items-center justify-center"
              aria-label="Menu"
              aria-expanded={isMenuOpen}
            >
              <span className="relative w-6 h-6 flex flex-col items-center justify-center">
                <span
                  className={`block w-6 h-0.5 bg-current transition-all duration-300 ${
                    isMenuOpen ? 'rotate-45 translate-y-0' : 'translate-y-[-6px]'
                  }`}
                />
                <span
                  className={`block w-6 h-0.5 bg-current my-0.5 transition-all duration-300 ${
                    isMenuOpen ? 'opacity-0' : 'opacity-100'
                  }`}
                />
                <span
                  className={`block w-6 h-0.5 bg-current transition-all duration-300 ${
                    isMenuOpen ? '-rotate-45 translate-y-0' : 'translate-y-[6px]'
                  }`}
                />
              </span>
            </button>

            <Link href={'/'} className="flex-shrink-0">
              <Image
                src="/logo.png"
                alt="Brothers Shop"
                width={120}
                height={40}
                className="h-10 w-auto drop-shadow-md"
              />
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6 lg:space-x-8">
            <div className="relative" ref={shopDropdownRef}>
              <button
                onClick={toggleShopDropdown}
                className="flex items-center gap-1 text-navy hover:text-camel-dark transition-colors duration-200 font-medium uppercase tracking-wide text-sm whitespace-nowrap"
              >
                {t('nav.shopAll')}
                <svg
                  className={`w-4 h-4 transition-transform duration-200 ${isShopDropdownOpen ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {isShopDropdownOpen && (
                <div className="absolute top-full left-0 mt-2 w-64 bg-white shadow-xl border border-gray-200 rounded-xl overflow-hidden z-[200]">
                  <div className="py-2">
                    <Link
                      href="/product"
                      className="block px-4 py-3 text-sm text-gray-800 hover:bg-gray-50 transition-colors uppercase tracking-wider font-medium"
                      onClick={() => setIsShopDropdownOpen(false)}
                    >
                      {t('products.allProducts')}
                    </Link>
                    <div className="border-t border-gray-100 my-1"></div>
                    {categories.map((category) => (
                      <Link
                        key={category.id}
                        href={`/product?category=${category.slug}`}
                        className="block px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 hover:text-camel-dark transition-colors"
                        onClick={() => setIsShopDropdownOpen(false)}
                      >
                        {category.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/about"
              className="text-navy hover:text-camel-dark transition-colors duration-200 font-medium uppercase tracking-wide text-sm whitespace-nowrap"
            >
              {t('nav.aboutUs')}
            </Link>
            <Link
              href="/contact"
              className="text-navy hover:text-camel-dark transition-colors duration-200 font-medium uppercase tracking-wide text-sm whitespace-nowrap"
            >
              {t('nav.contactUs')}
            </Link>
            <Link
              href="/track"
              className="text-navy hover:text-camel-dark transition-colors duration-200 font-medium uppercase tracking-wide text-sm whitespace-nowrap flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]">local_shipping</span>
              Track Order
            </Link>
          </nav>

          {/* Right Actions: Language, Search, Wishlist, Cart */}
          <div className="flex items-center space-x-2 md:space-x-4 shrink-0">
            <LanguageSwitcher />

            <Link
              href="/wishlist"
              className="relative min-w-[40px] min-h-[40px] flex items-center justify-center text-navy hover:text-camel-dark hover:bg-gray-100 rounded-full transition-all duration-200"
              aria-label={`Wishlist with ${totalWishlistItems} items`}
            >
              <span className="material-symbols-outlined text-[24px]">favorite</span>
              {totalWishlistItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-on-primary text-[10px] font-bold min-w-[18px] h-[18px] flex items-center justify-center px-1 rounded-full shadow-sm">
                  {totalWishlistItems > 99 ? '99+' : totalWishlistItems}
                </span>
              )}
            </Link>

            <Link
              href="/cart"
              className="relative min-w-[40px] min-h-[40px] flex items-center justify-center text-navy hover:text-camel-dark hover:bg-gray-100 rounded-full transition-all duration-200"
              aria-label={`Shopping cart with ${totalItems} items`}
            >
              <span className="material-symbols-outlined text-[24px]">shopping_cart</span>
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-camel text-navy text-[10px] font-bold min-w-[18px] h-[18px] flex items-center justify-center px-1 rounded-full shadow-sm">
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Mobile Menu - Enhanced slide-in drawer */}
        {isMenuOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-40 z-[150] md:hidden"
            onClick={() => setIsMenuOpen(false)}
          />
        )}

        <div
          ref={mobileMenuRef}
          className={`fixed left-0 top-[112px] bottom-0 w-[85%] max-w-[320px] bg-white z-[200] shadow-2xl transform transition-transform duration-300 ease-out md:hidden ${
            isMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="h-full overflow-y-auto flex flex-col">
            {/* Search */}
            <form onSubmit={handleSearch} className="p-4 border-b border-gray-100">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('nav.search')}
                  className="w-full px-4 py-2.5 pl-10 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-navy focus:ring-1 focus:ring-navy transition-all text-sm"
                />
                <svg
                  className="absolute left-3 top-3 w-4 h-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
            </form>

            {/* Navigation */}
            <nav className="flex-1 py-2">
              {/* Shop with Categories */}
              <div>
                <button
                  onClick={() => setIsCategoriesExpanded(!isCategoriesExpanded)}
                  className="flex items-center justify-between w-full px-5 py-3.5 text-gray-800 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-[22px] text-navy">
                      storefront
                    </span>
                    <span className="font-medium">{t('nav.shopAll')}</span>
                  </div>
                  <svg
                    className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${isCategoriesExpanded ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                {isCategoriesExpanded && (
                  <div className="bg-gray-50 py-1">
                    <button
                      onClick={() => handleMobileNavClick('/product')}
                      className="block w-full text-left px-5 pl-[52px] py-2.5 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                    >
                      {t('products.allProducts')}
                    </button>
                    {categories.map((category) => (
                      <button
                        key={category.id}
                        onClick={() => handleMobileNavClick(`/product?category=${category.slug}`)}
                        className="block w-full text-left px-5 pl-[52px] py-2.5 text-sm text-gray-600 hover:bg-gray-100 transition-colors"
                      >
                        {category.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={() => handleMobileNavClick('/about')}
                className="flex items-center gap-3 w-full px-5 py-3.5 text-gray-800 hover:bg-gray-50 transition-colors"
              >
                <span className="material-symbols-outlined text-[22px] text-navy">info</span>
                <span className="font-medium">{t('nav.aboutUs')}</span>
              </button>

              <button
                onClick={() => handleMobileNavClick('/contact')}
                className="flex items-center gap-3 w-full px-5 py-3.5 text-gray-800 hover:bg-gray-50 transition-colors"
              >
                <span className="material-symbols-outlined text-[22px] text-navy">
                  contact_support
                </span>
                <span className="font-medium">{t('nav.contactUs')}</span>
              </button>

              <button
                onClick={() => handleMobileNavClick('/track')}
                className="flex items-center gap-3 w-full px-5 py-3.5 text-gray-800 hover:bg-gray-50 transition-colors"
              >
                <span className="material-symbols-outlined text-[22px] text-navy">
                  local_shipping
                </span>
                <span className="font-medium">Track Order</span>
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Spacer */}
      <div style={{ height: headerHeight }}></div>
    </>
  );
}
