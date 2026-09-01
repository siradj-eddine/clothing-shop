'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      router.push('/admin-login');
    } else {
      setIsAuthenticated(true);
    }

    const checkScreen = () => {
      const desktop = window.innerWidth >= 1024;
      setIsDesktop(desktop);
      if (desktop) {
        setIsSidebarOpen(true);
      } else {
        setIsSidebarOpen(false);
      }
    };
    
    checkScreen();
    window.addEventListener('resize', checkScreen);
    return () => window.removeEventListener('resize', checkScreen);
  }, [router]);

  useEffect(() => {
    if (!isDesktop) {
      setIsSidebarOpen(false);
    }
  }, [pathname, isDesktop]);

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

  const isActive = (path: string) => pathname === path;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Header Bar */}
      <header className="fixed top-0 inset-x-0 h-14 bg-white border-b border-gray-200 z-50 flex items-center justify-between px-4 shadow-sm">
        <div className="flex items-center gap-3">
          <Link href="/admin/dashboard" className="flex items-center gap-2">
            <span
              className="material-symbols-outlined text-2xl text-blue-600"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              storefront
            </span>
            <span className="font-semibold text-sm md:text-base text-gray-800 whitespace-nowrap">
              {t('admin.brothersAdmin')}
            </span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all text-sm font-medium ${
                isActive(item.href)
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-700 hover:bg-blue-50 hover:text-blue-600'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-gray-600 hover:text-blue-600 hover:bg-gray-100 rounded-lg transition-all text-sm"
          >
            <span className="material-symbols-outlined text-[18px]">storefront</span>
            <span className="hidden md:inline">Store</span>
          </Link>

          <button
            onClick={() => {
              localStorage.removeItem('access_token');
              localStorage.removeItem('refresh_token');
              router.push('/admin-login');
            }}
            className="min-w-[44px] min-h-[44px] p-2 text-red-600 hover:bg-red-50 rounded-xl transition-all flex items-center justify-center"
            aria-label="Logout"
          >
            <span className="material-symbols-outlined text-[22px]">logout</span>
          </button>
        </div>
      </header>

      {/* Sidebar Overlay (mobile only) */}
      {isSidebarOpen && !isDesktop && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-14 left-0 bottom-0 z-40
          w-72 bg-white border-r border-gray-200
          transition-transform duration-300 ease-in-out
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
          flex flex-col shadow-lg
          overflow-y-auto
        `}
      >
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <span
              className="material-symbols-outlined text-2xl text-blue-600"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              storefront
            </span>
            <span className="font-semibold text-sm text-gray-800">
              {t('admin.brothersAdmin')}
            </span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-xl transition-all group
                ${isActive(item.href)
                  ? 'bg-blue-50 text-blue-600 font-medium shadow-sm'
                  : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600'
                }
              `}
              onClick={() => {
                if (!isDesktop) setIsSidebarOpen(false);
              }}
            >
              <span className="material-symbols-outlined text-[24px] group-hover:scale-110 transition-transform duration-200">
                {item.icon}
              </span>
              <span className="text-sm font-medium">{item.label}</span>
              {isActive(item.href) && (
                <span className="ml-auto w-1.5 h-6 bg-blue-600 rounded-full"></span>
              )}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-200">
          <button
            onClick={() => {
              localStorage.removeItem('access_token');
              localStorage.removeItem('refresh_token');
              router.push('/admin-login');
            }}
            className="flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl w-full transition-all group"
          >
            <span className="material-symbols-outlined text-[22px] group-hover:scale-110 transition-transform duration-200">
              logout
            </span>
            <span className="text-sm font-medium">{t('admin.logout')}</span>
          </button>
        </div>
      </aside>

      {/* 🔴 Floating Hamburger Button - Bottom Right Corner (Mobile Only) */}
      {!isDesktop && (
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="fixed bottom-6 right-6 z-50 lg:hidden bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-all duration-200 active:scale-95"
          aria-label="Toggle sidebar"
        >
          <span className="material-symbols-outlined text-2xl">
            {isSidebarOpen ? 'close' : 'menu'}
          </span>
        </button>
      )}

      {/* Main Content */}
      <main className="min-h-screen pt-14 lg:pl-72">
        <div className="p-4 md:p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
