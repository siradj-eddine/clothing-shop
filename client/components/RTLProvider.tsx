'use client';

import { useEffect, ReactNode, useState, useCallback } from 'react';

interface RTLProviderProps {
  children: ReactNode;
  initialLocale?: string;
}

function getLanguage(initialLocale?: string): string {
  if (typeof window === 'undefined') return initialLocale || 'en';
  const stored = localStorage.getItem('language');
  if (stored) return stored;
  // Read the cookie set by middleware
  const match = document.cookie.match(/(?:^|;\s*)language=([^;]*)/);
  if (match) return decodeURIComponent(match[1]);
  return initialLocale || 'en';
}

export default function RTLProvider({ children, initialLocale }: RTLProviderProps) {
  const [locale, setLocale] = useState(() => getLanguage(initialLocale));

  const updateDirection = useCallback((lang: string) => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    setLocale(lang);
  }, []);

  useEffect(() => {
    const savedLang = localStorage.getItem('language') || initialLocale || 'en';
    updateDirection(savedLang);
  }, [initialLocale, updateDirection]);

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'language') {
        updateDirection(e.newValue || initialLocale || 'en');
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [initialLocale, updateDirection]);

  return <>{children}</>;
}
