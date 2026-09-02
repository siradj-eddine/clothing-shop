'use client';

import { useEffect, ReactNode } from 'react';

interface RTLProviderProps {
  children: ReactNode;
  initialLocale?: string;
}

export default function RTLProvider({ children, initialLocale }: RTLProviderProps) {
  useEffect(() => {
    const savedLang = localStorage.getItem('language') || initialLocale || 'en';
    document.documentElement.dir = savedLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = savedLang;
  }, [initialLocale]);

  return <>{children}</>;
}
