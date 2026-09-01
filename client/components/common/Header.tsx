'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { productsApi } from '@/lib/api';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from './LanguageSwitcher';

export default function Header() {
  const { t } = useTranslation();
  const { totalItems } = useCart();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isShopDropdownOpen, setIsShopDropdownOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<any[]>([]);
  const [headerHeight, setHeaderHeight] = useState(96);

  const shopDropdownRef = useRef<HTMLDivElement>(null);
  const accountDropdownRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    setIsLoggedIn(!!token);

    productsApi.getCategories().then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (shopDropdownRef.current && !shopDropdownRef.current.contains(event.target as Node)) {
        setIsShopDropdownOpen(false);
      }
      if (
        accountDropdownRef.current &&
        !accountDropdownRef.current.contains(event.target as Node)
      ) {
        setIsAccountOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keep the spacer in sync with the header's real height. The header's
  // height isn't fixed - the announcement bar wraps differently per
  // language/screen width - so a hardcoded spacer clips content on phones.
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
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMenuOpen]);

  // Auto-close the mobile menu if the viewport grows past the md
  // breakpoint (e.g. rotating a tablet), so body scroll doesn't stay locked.
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setIsMenuOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setIsLoggedIn(false);
    router.push('/');
    setIsMenuOpen(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/product?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
      setIsMenuOpen(false);
    }
  };

  const toggleShopDropdown = () => {
    if (!isShopDropdownOpen) {
      productsApi.getCategories().then(setCategories).catch(console.error);
    }
    setIsShopDropdownOpen(!isShopDropdownOpen);
  };

  return (
    <>
      <header
        ref={headerRef}
        className="fixed top-0 w-full z-[100] bg-white shadow-md border-b border-gray-100"
      >
        {/* Top Bar - Announcement */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white text-center py-2 px-2 text-xs md:text-sm font-medium">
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

        {/* Main Header - grid on mobile so the logo is truly centered
            between the menu button and the icon cluster, regardless of
            how wide either side is. Reverts to the original flex layout
            on desktop, where the nav sits between logo and icons. */}
        <div className="grid grid-cols-[auto_1fr_auto] md:flex md:justify-between items-center h-16 px-4 md:px-8 max-w-7xl mx-auto gap-2">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden min-w-[44px] min-h-[44px] p-2 text-gray-700 hover:bg-gray-100 rounded-xl transition-all duration-200 z-[101] relative flex items-center justify-center"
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

          {/* Logo */}
          <Link href={'/'} className="justify-self-center md:justify-self-auto md:ml-0">
            <img src="/logo.png" alt="Brothers Shop" className="h-10 w-auto drop-shadow-md" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {/* Shop All with Click Dropdown */}
            <div className="relative" ref={shopDropdownRef}>
              <button
                onClick={toggleShopDropdown}
                className="flex items-center gap-1 text-gray-700 hover:text-blue-600 transition-colors duration-200 font-medium"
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
                <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden z-[200]">
                  <div className="py-2">
                    <Link
                      href="/product"
                      className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      onClick={() => setIsShopDropdownOpen(false)}
                    >
                      {t('products.allProducts')}
                    </Link>
                    <div className="border-t border-gray-100 my-1"></div>
                    {categories.map((category) => (
                      <Link
                        key={category.id}
                        href={`/product?category=${category.slug}`}
                        className="block px-4 py-2.5 text-sm text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition-colors"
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
              className="text-gray-700 hover:text-blue-600 transition-colors duration-200 font-medium"
            >
              {t('nav.aboutUs')}
            </Link>
            <Link
              href="/contact"
              className="text-gray-700 hover:text-blue-600 transition-colors duration-200 font-medium"
            >
              {t('nav.contactUs')}
            </Link>
          </nav>

          {/* Right Icons */}
          <div className="flex items-center space-x-1 md:space-x-3 justify-self-end">
            <LanguageSwitcher />
            {/* Account Dropdown */}
            <div className="relative" ref={accountDropdownRef}>
              <button
                onClick={() => setIsAccountOpen(!isAccountOpen)}
                className="p-2 text-gray-600 hover:text-blue-600 hover:bg-gray-100 rounded-full transition-all duration-200"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </button>

              {isAccountOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden z-[200]">
                  {isLoggedIn ? (
                    <>
                      <Link
                        href="/account/profile"
                        className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        onClick={() => setIsAccountOpen(false)}
                      >
                        {t('nav.myAccount')}
                      </Link>
                      <div className="border-t border-gray-100"></div>
                      <button
                        onClick={() => {
                          handleLogout();
                          setIsAccountOpen(false);
                        }}
                        className="flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors w-full text-left"
                      >
                        {t('nav.logout')}
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        onClick={() => setIsAccountOpen(false)}
                      >
                        {t('nav.login')}
                      </Link>
                      <div className="border-t border-gray-100"></div>
                      <Link
                        href="/register"
                        className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        onClick={() => setIsAccountOpen(false)}
                      >
                        {t('nav.register')}
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Cart */}
            <Link
              href="/cart"
              className="relative min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-200"
              aria-label={`Shopping cart with ${totalItems} items`}
            >
              <span className="material-symbols-outlined text-[26px]">shopping_cart</span>
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-gradient-to-br from-red-500 to-red-600 text-white text-[11px] font-bold rounded-full min-w-[20px] h-[20px] flex items-center justify-center px-1 shadow-lg ring-2 ring-white animate-pulse-once">
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Backdrop - dims and blocks the rest of the page while the mobile
          menu is open, and lets the user tap outside it to close it. */}
      <div
        onClick={() => setIsMenuOpen(false)}
        className={`fixed inset-0 bg-black/40 z-[250] md:hidden transition-opacity duration-300 ${
          isMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden="true"
      />

      {/* Mobile Menu - Full width, half height, slides down covering header */}
      <div
        ref={mobileMenuRef}
        className={`fixed left-0 right-0 top-0 bg-white z-[300] shadow-2xl transform transition-transform duration-300 ease-out ${
          isMenuOpen ? 'translate-y-0' : '-translate-y-full'
        } md:hidden`}
        style={{ height: '50vh' }}
      >
        <div className="h-full flex flex-col">
          {/* Close button */}
          <div className="flex items-center justify-end p-3">
            <button
              onClick={() => setIsMenuOpen(false)}
              className="min-w-[44px] min-h-[44px] p-2 text-gray-600 hover:bg-gray-100 rounded-xl transition-all flex items-center justify-center"
              aria-label="Close menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Navigation Links - centered, full width, half height */}
          <nav className="flex-1 flex flex-col justify-center items-stretch px-6 space-y-3">
            <Link
              href="/product"
              className="flex items-center justify-center px-6 py-4 bg-blue-600 text-white font-bold text-lg rounded-2xl hover:bg-blue-700 transition-all"
              onClick={() => setIsMenuOpen(false)}
            >
              <span className="material-symbols-outlined mr-2 text-[22px]">storefront</span>
              {t('nav.shopAll')}
            </Link>
            <Link
              href="/about"
              className="flex items-center justify-center px-6 py-3.5 bg-gray-50 text-gray-800 font-semibold text-base rounded-2xl hover:bg-gray-100 transition-all"
              onClick={() => setIsMenuOpen(false)}
            >
              {t('nav.aboutUs')}
            </Link>
            <Link
              href="/contact"
              className="flex items-center justify-center px-6 py-3.5 bg-gray-50 text-gray-800 font-semibold text-base rounded-2xl hover:bg-gray-100 transition-all"
              onClick={() => setIsMenuOpen(false)}
            >
              {t('nav.contactUs')}
            </Link>
          </nav>
        </div>
      </div>

      {/* Spacer - matches the header's real (measured) height instead of
          a hardcoded value, so content never gets clipped underneath it */}
      <div style={{ height: headerHeight }}></div>
    </>
  );
}
