'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useTranslation } from 'react-i18next';

export default function Footer() {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const footerSections = [
    {
      id: 'support',
      title: 'Support',
      links: [
        { href: '/shipping-returns', label: t('footer.shippingReturns') || 'Shipping & Returns' },
        { href: '/size-guide', label: t('footer.sizeGuide') || 'Size Guide' },
        { href: '/contact', label: t('footer.contact') || 'Contact Us' },
        { href: '/faqs', label: 'FAQs' },
      ],
    },
    {
      id: 'company',
      title: 'Company',
      links: [
        { href: '/about', label: t('footer.about') || 'About Us' },
        { href: '/privacy', label: t('footer.privacyPolicy') || 'Privacy Policy' },
      ],
    },
    {
      id: 'social',
      title: 'Follow Us',
      links: [],
      social: true,
    },
  ];

  return (
    <footer className="w-full bg-navy text-ivory mt-auto">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 py-10 md:py-16">
        {/* Mobile Accordion Footer */}
        <div className="lg:hidden space-y-2">
          {footerSections.map((section) => (
            <div key={section.id} className="border-b border-ivory/10">
              <button
                onClick={() => toggleSection(section.id)}
                className="w-full flex items-center justify-between py-4 text-left"
              >
                <span className="text-sm font-bold">{section.title}</span>
                <span
                  className={`material-symbols-outlined text-lg transition-transform ${
                    expandedSection === section.id ? 'rotate-180' : ''
                  }`}
                >
                  expand_more
                </span>
              </button>
              <div
                className={`overflow-hidden transition-all duration-300 ${
                  expandedSection === section.id ? 'max-h-96 pb-4' : 'max-h-0'
                }`}
              >
                {section.social ? (
                  <div className="flex gap-4">
                    <a
                      href="https://www.facebook.com/BrothersShopAlgeria"
                      className="w-10 h-10 rounded-full bg-ivory/10 flex items-center justify-center hover:bg-camel hover:text-navy transition-colors"
                      aria-label="Facebook"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879v-6.99h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.99C18.343 21.128 22 16.991 22 12z" />
                      </svg>
                    </a>
                    <a
                      href="https://www.instagram.com/BrothersShopAlgeria"
                      className="w-10 h-10 rounded-full bg-ivory/10 flex items-center justify-center hover:bg-camel hover:text-navy transition-colors"
                      aria-label="Instagram"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073z" />
                      </svg>
                    </a>
                  </div>
                ) : (
                  <div className="flex flex-col space-y-3">
                    {section.links.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="text-sm text-ivory/70 hover:text-camel transition-colors"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Grid Footer */}
        <div className="hidden lg:grid grid-cols-4 gap-8 pb-10 border-b border-ivory/10">
          {/* Brand */}
          <div className="col-span-1">
            <Image
              src="/logo-white.png"
              alt="Brothers Shop"
              width={144}
              height={48}
              className="h-12 w-auto mb-4"
            />
            <p className="text-sm text-ivory/70 leading-relaxed mb-4">
              Premium menswear crafted with the finest materials for the modern Algerian man.
            </p>
            <div className="flex gap-3">
              <a
                href="https://www.facebook.com/BrothersShopAlgeria"
                className="w-9 h-9 rounded-full bg-ivory/10 flex items-center justify-center hover:bg-camel hover:text-navy transition-colors"
                aria-label="Facebook"
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879v-6.99h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.99C18.343 21.128 22 16.991 22 12z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com/BrothersShopAlgeria"
                className="w-9 h-9 rounded-full bg-ivory/10 flex items-center justify-center hover:bg-camel hover:text-navy transition-colors"
                aria-label="Instagram"
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider mb-4">Support</h3>
            <div className="space-y-3">
              <Link
                href="/shipping-returns"
                className="block text-sm text-ivory/70 hover:text-camel transition-colors"
              >
                Shipping & Returns
              </Link>
              <Link
                href="/size-guide"
                className="block text-sm text-ivory/70 hover:text-camel transition-colors"
              >
                Size Guide
              </Link>
              <Link
                href="/contact"
                className="block text-sm text-ivory/70 hover:text-camel transition-colors"
              >
                Contact Us
              </Link>
              <Link
                href="/faqs"
                className="block text-sm text-ivory/70 hover:text-camel transition-colors"
              >
                FAQs
              </Link>
            </div>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider mb-4">Company</h3>
            <div className="space-y-3">
              <Link
                href="/about"
                className="block text-sm text-ivory/70 hover:text-camel transition-colors"
              >
                About Us
              </Link>
              <Link
                href="/privacy"
                className="block text-sm text-ivory/70 hover:text-camel transition-colors"
              >
                Privacy Policy
              </Link>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider mb-4">Contact</h3>
            <div className="space-y-3">
              <p className="text-sm text-ivory/70 flex items-center gap-2">
                <span className="material-symbols-outlined text-base">mail</span>
                siradjboulemaiz@gmail.com
              </p>
              <p className="text-sm text-ivory/70 flex items-center gap-2">
                <span className="material-symbols-outlined text-base">location_on</span>
                Constantine, Algeria
              </p>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-6 md:pt-8 text-center">
          <p className="text-xs md:text-sm text-ivory/50">
            © {currentYear} Brothers Shop. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
