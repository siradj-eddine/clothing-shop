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

  const shopDropdownRef = useRef<HTMLDivElement>(null);
  const accountDropdownRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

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
      <header className="fixed top-0 w-full z-[100] bg-white shadow-md border-b border-gray-100">
        {/* Top Bar - Announcement */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white text-center py-2 text-xs md:text-sm font-medium">
          <span className="inline-flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
        <div className="flex justify-between items-center h-16 px-4 md:px-8 max-w-7xl mx-auto">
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
          <Link href={'/'} className="md:ml-0">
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
          <div className="flex items-center space-x-3">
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
                  ) : null}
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

        {/* Mobile Menu - Slides down from top */}
        <div
          ref={mobileMenuRef}
          className={`fixed left-0 right-0 top-[72px] bottom-0 bg-white z-[200] transform transition-all duration-300 ease-out overflow-y-auto ${
            isMenuOpen
              ? 'translate-y-0 opacity-100'
              : '-translate-y-4 opacity-0 pointer-events-none'
          } md:hidden`}
        >
          <div className="min-h-full flex flex-col">
            {/* Menu Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <Link href={'/'} className="flex items-center" onClick={() => setIsMenuOpen(false)}>
                <img src="/logo.png" alt="Brothers Shop" className="h-10 w-auto" />
              </Link>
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

            {/* Search */}
            <div className="p-4">
              <form onSubmit={handleSearch} className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('nav.search')}
                  className="w-full px-4 py-3 pl-10 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
                />
                <svg
                  className="absolute left-3 top-3.5 w-5 h-5 text-gray-400"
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
              </form>
            </div>

            {/* Navigation Links */}
            <nav className="flex-1 px-4 space-y-1">
              <button
                onClick={toggleShopDropdown}
                className="flex items-center justify-between w-full px-4 py-3.5 text-gray-800 font-semibold hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-all"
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
                <div className="ml-4 space-y-1">
                  <Link
                    href="/product"
                    className="block px-4 py-2.5 text-gray-600 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-all"
                    onClick={() => {
                      setIsMenuOpen(false);
                      setIsShopDropdownOpen(false);
                    }}
                  >
                    {t('products.allProducts')}
                  </Link>
                  {categories.map((category) => (
                    <Link
                      key={category.id}
                      href={`/product?category=${category.slug}`}
                      className="block px-4 py-2.5 text-gray-600 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-all"
                      onClick={() => {
                        setIsMenuOpen(false);
                        setIsShopDropdownOpen(false);
                      }}
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              )}

              <div className="border-t border-gray-100 my-2"></div>
              <Link
                href="/about"
                className="flex items-center px-4 py-3.5 text-gray-800 font-semibold hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-all"
                onClick={() => setIsMenuOpen(false)}
              >
                {t('nav.aboutUs')}
              </Link>
              <Link
                href="/contact"
                className="flex items-center px-4 py-3.5 text-gray-800 font-semibold hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-all"
                onClick={() => setIsMenuOpen(false)}
              >
                {t('nav.contactUs')}
              </Link>
            </nav>

            {/* Bottom Section - Account & Cart */}
            <div className="p-4 border-t border-gray-100 space-y-2">
              {isLoggedIn ? (
                <button
                  onClick={() => {
                    handleLogout();
                    setIsMenuOpen(false);
                  }}
                  className="flex items-center gap-3 w-full px-4 py-3 text-red-600 font-semibold hover:bg-red-50 rounded-xl transition-all"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 16l4-4m0-4l-4 4m4-4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3v-8a3 3 0 013-3h4a3 3 0 013 3v1"
                    />
                  </svg>
                  {t('nav.logout')}
                </button>
              ) : (
                <Link
                  href="/account/login"
                  className="flex items-center gap-3 w-full px-4 py-3 text-gray-800 font-semibold hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-all"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M11 16l-4-4m0 0l4-4m-4 4h14m-7 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3v-8a3 3 0 013-3h4a3 3 0 013 3v1"
                    />
                  </svg>
                  {t('nav.login')}
                </Link>
              )}
              <Link
                href="/cart"
                className="flex items-center gap-3 w-full px-4 py-3 bg-primary text-white font-semibold rounded-xl hover:bg-primary-container transition-all"
                onClick={() => setIsMenuOpen(false)}
              >
                <span className="material-symbols-outlined text-[20px]">shopping_cart</span>
                {t('nav.cart')} ({totalItems})
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Spacer */}
      <div className="h-[72px]"></div>
    </>
  );
}
