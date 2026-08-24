'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Cart } from '@/lib/types';
import { cartApi } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import toast from 'react-hot-toast';

interface CartContextType {
  cart: Cart | null;
  isLoading: boolean;
  addToCart: (productId: number, quantity: number, size?: string, color?: string) => Promise<void>;
  updateQuantity: (itemId: number, quantity: number) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
  totalItems: number;
  subtotal: string;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshCart = async () => {
    try {
      setCart(await cartApi.get());
    } catch (error) {
      console.error('Failed to fetch cart:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * `addToCart` is called from product cards that do not await it, so it
   * reports its own outcome and never rejects. `updateQuantity`, `removeItem`
   * and `clearCart` are awaited by the cart page, so they let the error through
   * for the caller to report -- swallowing it here is what previously produced
   * a "Quantity updated" toast on top of a failure, with the old quantity still
   * on screen.
   */
  const addToCart = async (productId: number, quantity: number, size?: string, color?: string) => {
    try {
      setCart(await cartApi.add(productId, quantity, size, color));
      toast.success('Added to cart!');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to add to cart'));
    }
  };

  const updateQuantity = async (itemId: number, quantity: number) => {
    setCart(await cartApi.update(itemId, quantity));
  };

  const removeItem = async (itemId: number) => {
    setCart(await cartApi.remove(itemId));
  };

  const clearCart = async () => {
    await cartApi.clear();
    await refreshCart();
  };

  useEffect(() => {
    refreshCart();
  }, []);

  const totalItems = cart?.total_items || 0;
  const subtotal = cart?.total || '0.00';

  return (
    <CartContext.Provider
      value={{
        cart,
        isLoading,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart,
        totalItems,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
