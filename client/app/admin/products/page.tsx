'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { productsApi } from '@/lib/api';
import { Product } from '@/lib/types';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';

export default function AdminProductsPage() {
  const { t } = useTranslation();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchProducts = useCallback(() => {
    setLoading(true);
    productsApi
      .getAll({ page_size: 50 }, { noCache: true })
      .then((response) => {
        setProducts(response.results);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleDelete = async (product: Product) => {
    if (!confirm(t('admin.confirmDeleteProduct', { name: product.name }))) {
      return;
    }

    setDeletingId(product.id);
    try {
      await productsApi.delete(product.slug);
      toast.success(t('admin.productDeleted'));
      fetchProducts();
    } catch (error: any) {
      toast.error(error.response?.data?.message || t('admin.failedToDeleteProduct'));
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 md:p-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6 md:mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-on-surface">
            {t('admin.products')}
          </h1>
          <p className="text-sm md:text-base text-on-surface-variant mt-1">
            {t('admin.productsDescription')}
          </p>
        </div>
        <Link
          href="/admin/products/add"
          className="bg-primary text-on-primary px-5 py-2.5 md:px-6 md:py-3 rounded-lg text-sm md:text-base font-medium hover:bg-primary-container transition-all flex items-center gap-2 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          {t('admin.addProduct')}
        </Link>
      </div>

      {/* Mobile: Card Layout */}
      <div className="md:hidden space-y-3">
        {products.map((product) => (
          <div
            key={product.id}
            className="bg-white rounded-xl border border-gray-200 p-4 flex gap-3 items-start"
          >
            <div className="w-16 h-16 rounded-lg bg-gray-100 overflow-hidden relative flex-shrink-0">
              {product.main_image_url ? (
                <Image
                  src={product.main_image_url}
                  alt={product.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                  <span className="material-symbols-outlined text-2xl">image_not_supported</span>
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-1">
                <h3 className="font-semibold text-gray-900 text-sm line-clamp-1">{product.name}</h3>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-medium flex-shrink-0 ${
                    product.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {product.is_active ? t('admin.active') : t('admin.inactive')}
                </span>
              </div>
              <p className="text-xs text-gray-500 mb-2">
                {product.category_name || '-'} •{' '}
                <span className={product.stock < 10 ? 'text-red-600 font-medium' : ''}>
                  {t('admin.stock')}: {product.stock}
                </span>
              </p>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-gray-900">{product.price} DZD</span>
                <div className="flex gap-1">
                  <Link
                    href={`/admin/products/${product.slug}/edit`}
                    className="min-w-[36px] min-h-[36px] p-1.5 text-gray-600 hover:text-primary rounded-md hover:bg-blue-50 transition-colors flex items-center justify-center"
                    aria-label={t('admin.edit')}
                  >
                    <span className="material-symbols-outlined text-[20px]">edit</span>
                  </Link>
                  <button
                    onClick={() => handleDelete(product)}
                    disabled={deletingId === product.id}
                    className="min-w-[36px] min-h-[36px] p-1.5 text-gray-600 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors disabled:opacity-50 flex items-center justify-center"
                    aria-label={t('admin.delete')}
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {deletingId === product.id ? 'hourglass_top' : 'delete'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
        {products.length === 0 && (
          <div className="text-center py-12 text-gray-500 bg-white rounded-xl border border-gray-200">
            {t('admin.noProductsFound')}
          </div>
        )}
      </div>

      {/* Desktop: Table Layout */}
      <div className="hidden md:block bg-surface-container-lowest rounded-xl border border-outline-variant/30 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-surface-bright border-b border-outline-variant/50">
              <tr>
                <th className="p-4 text-left text-secondary text-sm font-medium">
                  {t('admin.image')}
                </th>
                <th className="p-4 text-left text-secondary text-sm font-medium">
                  {t('admin.name')}
                </th>
                <th className="p-4 text-left text-secondary text-sm font-medium">
                  {t('admin.category')}
                </th>
                <th className="p-4 text-left text-secondary text-sm font-medium">
                  {t('admin.stock')}
                </th>
                <th className="p-4 text-left text-secondary text-sm font-medium">
                  {t('admin.price')}
                </th>
                <th className="p-4 text-left text-secondary text-sm font-medium">
                  {t('admin.status')}
                </th>
                <th className="p-4 text-right text-secondary text-sm font-medium">
                  {t('admin.actions')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {products.map((product) => (
                <tr
                  key={product.id}
                  className="hover:bg-surface-container-low transition-colors group"
                >
                  <td className="p-4">
                    <div className="w-12 h-12 rounded-lg bg-surface-variant overflow-hidden relative">
                      {product.main_image_url ? (
                        <Image
                          src={product.main_image_url}
                          alt={product.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-outline">
                          <span className="material-symbols-outlined text-2xl">
                            image_not_supported
                          </span>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="font-medium text-on-surface">{product.name}</span>
                  </td>
                  <td className="p-4 text-secondary">{product.category_name || '-'}</td>
                  <td className="p-4">
                    <span
                      className={product.stock < 10 ? 'text-error font-medium' : 'text-secondary'}
                    >
                      {product.stock}
                    </span>
                  </td>
                  <td className="p-4 font-medium text-on-surface">{product.price} DZD</td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        product.is_active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {product.is_active ? t('admin.active') : t('admin.inactive')}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/admin/products/${product.slug}/edit`}
                        className="p-1.5 text-secondary hover:text-primary rounded-md hover:bg-surface-container transition-colors"
                      >
                        <span className="material-symbols-outlined text-[20px]">edit</span>
                      </Link>
                      <button
                        onClick={() => handleDelete(product)}
                        disabled={deletingId === product.id}
                        className="p-1.5 text-secondary hover:text-error rounded-md hover:bg-error-container transition-colors disabled:opacity-50"
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          {deletingId === product.id ? 'hourglass_top' : 'delete'}
                        </span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-secondary">
                    {t('admin.noProductsFound')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
