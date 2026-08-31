'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      router.push('/admin-login');
    } else {
      setIsAuthenticated(true);
    }

    // Check if mobile
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      // Auto-open sidebar on desktop, close on mobile
      if (mobile) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, [router]);

  useEffect(() => {
    if (isSidebarOpen && isMobile) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isSidebarOpen, isMobile]);

  if (!isAuthenticated) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const handleOverlayClick = () => {
    setIsSidebarOpen(false);
  };

  const navItems = [
    { href: '/admin/dashboard', icon: 'dashboard', label: t('admin.dashboard') },
    { href: '/admin/products', icon: 'inventory_2', label: t('admin.products') },
    { href: '/admin/orders', icon: 'receipt_long', label: t('admin.orders') },
    { href: '/admin/categories', icon: 'category', label: t('admin.categories') },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Top Header Bar */}
      <header className="md:hidden fixed top-0 inset-x-0 h-14 bg-white border-b border-gray-200 z-40 flex items-center justify-between px-3 shadow-sm">
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="min-w-[44px] min-h-[44px] p-2 -ml-2 text-gray-700 hover:bg-gray-100 rounded-xl transition-all duration-200 flex items-center justify-center"
          aria-label="Toggle menu"
          aria-expanded={isSidebarOpen}
        >
          <span className="relative w-6 h-6 flex flex-col items-center justify-center">
            <span
              className={`block w-6 h-0.5 bg-current transition-all duration-300 ${
                isSidebarOpen ? 'rotate-45 translate-y-0' : '-translate-y-[6px]'
              }`}
            />
            <span
              className={`block w-6 h-0.5 bg-current my-0.5 transition-all duration-300 ${
                isSidebarOpen ? 'opacity-0' : 'opacity-100'
              }`}
            />
            <span
              className={`block w-6 h-0.5 bg-current transition-all duration-300 ${
                isSidebarOpen ? '-rotate-45 translate-y-0' : 'translate-y-[6px]'
              }`}
            />
          </span>
        </button>

        <div className="flex items-center gap-2 flex-1 justify-center">
          <span
            className="material-symbols-outlined text-2xl text-primary"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            storefront
          </span>
          <span className="font-semibold text-sm text-gray-800">{t('admin.brothersAdmin')}</span>
        </div>

        <Link
          href="/"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-600 hover:text-primary hover:bg-gray-100 rounded-xl transition-all"
          aria-label="View store"
        >
          <span className="material-symbols-outlined text-[22px]">storefront</span>
        </Link>
      </header>

      <div className="flex pt-14 md:pt-0">
        {/* Sidebar */}
        <aside
          className={`
            fixed md:sticky md:top-0 z-50 md:z-30
            bg-white border-r border-gray-200 h-screen md:h-screen transition-transform duration-300 ease-in-out
            flex flex-col w-72
            ${isSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
            md:translate-x-0
            ${isMobile && !isSidebarOpen ? 'pointer-events-none' : ''}
          `}
          style={{ top: isMobile ? '3.5rem' : '0' }}
        >
          {/* Logo Area */}
          <div className="p-5 flex items-center gap-3 border-b border-gray-100">
            <span
              className="material-symbols-outlined text-3xl text-primary"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              storefront
            </span>
            <span className="font-semibold text-lg text-gray-800 whitespace-nowrap">
              {t('admin.brothersAdmin')}
            </span>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-6 space-y-2 overflow-y-auto">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-blue-50 hover:text-primary rounded-xl transition-all group"
                onClick={() => {
                  if (isMobile) setIsSidebarOpen(false);
                }}
              >
                <span className="material-symbols-outlined text-[24px] group-hover:scale-110 transition-transform duration-200">
                  {item.icon}
                </span>
                <span className="text-sm font-medium whitespace-nowrap">{item.label}</span>
              </Link>
            ))}
          </nav>

          {/* Logout Button */}
          <div className="p-4 border-t border-gray-100">
            <button
              onClick={() => {
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                router.push('/admin-login');
              }}
              className="flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl w-full transition-all group"
            >
              <span className="material-symbols-outlined text-[24px] group-hover:scale-110 transition-transform">
                logout
              </span>
              <span className="text-sm font-medium whitespace-nowrap">{t('admin.logout')}</span>
            </button>
          </div>
        </aside>

        {/* Overlay for mobile */}
        {isSidebarOpen && isMobile && (
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 animate-fadeIn"
            onClick={handleOverlayClick}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto min-h-screen transition-all duration-300 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
