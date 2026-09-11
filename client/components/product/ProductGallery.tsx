'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTranslation } from 'react-i18next';

interface ProductImage {
  id: number;
  image: string;
  image_url: string;
  is_main: boolean;
  sort_order: number;
}

export default function ProductGallery({
  images,
  productName,
}: {
  images: ProductImage[];
  productName: string;
}) {
  const { t } = useTranslation();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  const currentImage = images[selectedIndex]?.image_url || images[0]?.image_url || '';

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="w-full">
      {/* Main Image Stage */}
      <div
        className="relative bg-surface-container-lowest rounded-3xl overflow-hidden border border-outline-variant/30 shadow-md aspect-[3/4] sm:aspect-[4/5] lg:aspect-[3/4] max-h-[580px] w-full flex items-center justify-center group cursor-zoom-in"
        onClick={() => currentImage && setIsZoomOpen(true)}
      >
        {currentImage ? (
          <Image
            src={currentImage}
            alt={productName}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
            priority
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-outline p-8">
            <span className="material-symbols-outlined text-6xl mb-2">image_not_supported</span>
            <p className="text-xs font-semibold">{t('productDetail.noImageAvailable')}</p>
          </div>
        )}

        {/* Zoom Hint Icon */}
        <div className="absolute top-4 right-4 w-9 h-9 rounded-full bg-surface-container-lowest/80 backdrop-blur-md flex items-center justify-center text-on-surface shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="material-symbols-outlined text-[18px]">zoom_in</span>
        </div>

        {/* Image Counter Badge */}
        {images.length > 1 && (
          <div className="absolute bottom-4 right-4 px-3 py-1 bg-black/60 backdrop-blur-md text-white text-xs font-bold rounded-full">
            {selectedIndex + 1} / {images.length}
          </div>
        )}

        {/* Carousel Navigation Arrows */}
        {images.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-surface-container-lowest/90 backdrop-blur-md text-on-surface flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-primary hover:text-on-primary"
              aria-label={t('productDetail.previousImage')}
            >
              <span className="material-symbols-outlined text-[22px]">chevron_left</span>
            </button>
            <button
              onClick={handleNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-surface-container-lowest/90 backdrop-blur-md text-on-surface flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-primary hover:text-on-primary"
              aria-label={t('productDetail.nextImage')}
            >
              <span className="material-symbols-outlined text-[22px]">chevron_right</span>
            </button>
          </>
        )}
      </div>

      {/* Thumbnail Selector Strip */}
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto py-3 px-1 mt-2 scrollbar-none">
          {images.map((img, idx) => (
            <button
              key={img.id || idx}
              onClick={() => setSelectedIndex(idx)}
              className={`relative w-18 h-22 sm:w-20 sm:h-24 rounded-2xl overflow-hidden border-2 transition-all flex-shrink-0 bg-surface-container-low ${
                selectedIndex === idx
                  ? 'border-primary ring-2 ring-primary/30 shadow-md scale-105'
                  : 'border-outline-variant/40 hover:border-primary/60 opacity-80 hover:opacity-100'
              }`}
            >
              <Image
                src={img.image_url}
                alt={t('productDetail.thumbnailAlt', { name: productName, number: idx + 1 })}
                fill
                sizes="96px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox / Zoom Modal */}
      {isZoomOpen && currentImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setIsZoomOpen(false)}
        >
          <button
            onClick={() => setIsZoomOpen(false)}
            className="absolute top-6 right-6 w-11 h-11 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-colors z-10"
            aria-label={t('productDetail.closeZoom')}
          >
            <span className="material-symbols-outlined text-2xl">close</span>
          </button>

          <div
            className="relative max-w-4xl max-h-[85vh] w-full h-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={currentImage}
              alt={productName}
              width={1200}
              height={1500}
              className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl"
              sizes="(max-width: 768px) 100vw, 80vw"
            />

            {images.length > 1 && (
              <>
                <button
                  onClick={handlePrev}
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/40 transition-colors shadow-lg"
                  aria-label={t('productDetail.previousImage')}
                >
                  <span className="material-symbols-outlined text-3xl">chevron_left</span>
                </button>
                <button
                  onClick={handleNext}
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/40 transition-colors shadow-lg"
                  aria-label={t('productDetail.nextImage')}
                >
                  <span className="material-symbols-outlined text-3xl">chevron_right</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
