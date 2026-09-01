'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      router.push('/admin-login');
    } else {
      setIsAuthenticated(true);
    }

    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setIsMenuOpen(false);
      }
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, [router]);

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

  if (!isAuthenticated) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const navItems = [
    { href: '/admin/dashboard', icon: 'dashboard', label: t('admin.dashboard') },
    { href: '/admin/products', icon: 'inventory_2', label: t('admin.products') },
    { href: '/admin/orders', icon: 'receipt_long', label: t('admin.orders') },
    { href: '/admin/categories', icon: 'category', label: t('admin.categories') },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Header Bar - visible on all screens */}
      <header className="fixed top-0 inset-x-0 h-14 bg-white border-b border-gray-200 z-40 flex items-center justify-between px-3 md:px-6 shadow-sm">
        <div className="flex items-center gap-2">
          <Link href="/admin/dashboard" className="flex items-center gap-2">
            <span
              className="material-symbols-outlined text-2xl text-primary"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              storefront
            </span>
            <span className="font-semibold text-sm md:text-base text-gray-800 whitespace-nowrap">
              {t('admin.brothersAdmin')}
            </span>
          </Link>
        </div>

        {/* Desktop: Navigation links inline */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-primary rounded-lg transition-all text-sm font-medium"
            >
              <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-gray-600 hover:text-primary hover:bg-gray-100 rounded-lg transition-all text-sm"
          >
            <span className="material-symbols-outlined text-[18px]">storefront</span>
            <span className="hidden md:inline">Store</span>
          </Link>
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden min-w-[44px] min-h-[44px] p-2 text-gray-700 hover:bg-gray-100 rounded-xl transition-all duration-200 flex items-center justify-center"
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
          >
            <span className="relative w-6 h-6 flex flex-col items-center justify-center">
              <span
                className={`block w-6 h-0.5 bg-current transition-all duration-300 ${
                  isMenuOpen ? 'rotate-45 translate-y-0' : '-translate-y-[6px]'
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
          <button
            onClick={() => {
              localStorage.removeItem('access_token');
              localStorage.removeItem('refresh_token');
              router.push('/admin-login');
            }}
            className="hidden md:flex min-w-[44px] min-h-[44px] p-2 text-red-600 hover:bg-red-50 rounded-xl transition-all items-center justify-center"
            aria-label="Logout"
          >
            <span className="material-symbols-outlined text-[22px]">logout</span>
          </button>
        </div>
      </header>

      {/* Mobile Menu - slides down from top, half height, full width, covers header */}
      <div
        className={`fixed left-0 right-0 top-0 bg-white z-[300] shadow-2xl transform transition-transform duration-300 ease-out md:hidden ${
          isMenuOpen ? 'translate-y-0' : '-translate-y-full'
        }`}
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

          {/* Navigation Links - centered */}
          <nav className="flex-1 flex flex-col justify-center items-stretch px-6 space-y-3">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-center gap-2 px-6 py-3.5 bg-gray-50 text-gray-800 font-semibold text-base rounded-2xl hover:bg-blue-50 hover:text-blue-600 transition-all"
                onClick={() => setIsMenuOpen(false)}
              >
                <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
                {item.label}
              </Link>
            ))}

            <button
              onClick={() => {
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                router.push('/admin-login');
              }}
              className="flex items-center justify-center gap-2 px-6 py-3.5 bg-red-50 text-red-600 font-semibold text-base rounded-2xl hover:bg-red-100 transition-all"
            >
              <span className="material-symbols-outlined text-[22px]">logout</span>
              {t('admin.logout')}
            </button>
          </nav>
        </div>
      </div>

      {/* Desktop: Left Sidebar */}
      <aside className="hidden md:flex fixed top-14 left-0 bottom-0 w-64 bg-white border-r border-gray-200 z-30 flex-col">
        <nav className="flex-1 px-3 py-6 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-blue-50 hover:text-primary rounded-xl transition-all group"
            >
              <span className="material-symbols-outlined text-[24px] group-hover:scale-110 transition-transform duration-200">
                {item.icon}
              </span>
              <span className="text-sm font-medium whitespace-nowrap">{item.label}</span>
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main Content - always has pt-14 for the fixed header */}
      <main className="min-h-screen pt-14 md:pl-64">{children}</main>
    </div>
  );
}
