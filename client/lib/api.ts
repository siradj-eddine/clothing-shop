import axiosInstance from './axios';
import {
  Product,
  ProductsResponse,
  Cart,
  Order,
  LoginCredentials,
  AuthTokens,
  Category,
} from './types';

export const productsApi = {
  getAll: async (
    params?: {
      page?: number;
      page_size?: number;
      search?: string;
      /** Category slug, e.g. `t-shirts`. */
      category__slug?: string;
      /** One entry of Product.sizes, e.g. `M`. */
      size?: string;
      /** One entry of Product.colors. */
      color?: string;
      min_price?: number;
      max_price?: number;
      in_stock?: boolean;
      ordering?: string;
    },
    options?: { noCache?: boolean }
  ): Promise<ProductsResponse> => {
    const response = await axiosInstance.get('/products/', {
      params: {
        ...params,
        // The endpoint is cached server-side for 3 minutes. The admin list has
        // to show a create/edit/delete straight away, so it bypasses the cache;
        // the storefront benefits from it (writes call CacheManager anyway).
        ...(options?.noCache ? { _t: Date.now() } : {}),
      },
    });
    return response.data;
  },

  getBySlug: async (slug: string): Promise<Product> => {
    const response = await axiosInstance.get(`/products/${slug}/`);
    return response.data;
  },

  getCategories: async () => {
    const response = await axiosInstance.get('/products/categories/');
    return response.data;
  },

  create: async (productData: {
    name: string;
    slug: string;
    description: string;
    price: number;
    promo_price?: number | null;
    category: number | null;
    stock: number;
    sizes: string[];
    colors: string[];
    is_active: boolean;
  }): Promise<Product> => {
    const response = await axiosInstance.post('/products/create/', productData);
    return response.data;
  },

  update: async (
    slug: string,
    productData: Partial<{
      name: string;
      description: string;
      price: number;
      promo_price: number | null;
      category: number;
      stock: number;
      sizes: string[];
      colors: string[];
      is_active: boolean;
    }>
  ): Promise<Product> => {
    const response = await axiosInstance.patch(`/products/${slug}/update/`, productData);
    return response.data;
  },

  delete: async (slug: string): Promise<void> => {
    await axiosInstance.delete(`/products/${slug}/delete/`);
  },

  uploadImage: async (
    productId: number,
    imageFile: File,
    isMain: boolean = false,
    sortOrder: number = 0
  ): Promise<any> => {
    const formData = new FormData();
    formData.append('product', productId.toString());
    formData.append('image', imageFile);
    formData.append('is_main', isMain.toString());
    formData.append('sort_order', sortOrder.toString());

    const response = await axiosInstance.post('/products/images/upload/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  setMainImage: async (imageId: number): Promise<any> => {
    const response = await axiosInstance.post(`/products/images/${imageId}/set-main/`);
    return response.data;
  },

  deleteImage: async (imageId: number): Promise<void> => {
    await axiosInstance.delete(`/products/images/${imageId}/`);
  },

  getProductImages: async (productId: number): Promise<any[]> => {
    const response = await axiosInstance.get(`/products/${productId}/`);
    return response.data.images || [];
  },

  getAllCategories: async (): Promise<Category[]> => {
    // Admin requests bypass the public cache by appending a unique
    // timestamp query param. The server's cache_page decorator keys
    // on the full URL, so a unique ?t= forces a fresh DB query.
    const response = await axiosInstance.get('/products/categories/', {
      params: { t: Date.now() },
    });
    return response.data;
  },

  createCategory: async (data: { name: string; slug: string }): Promise<Category> => {
    const response = await axiosInstance.post('/products/categories/create/', data);
    return response.data;
  },

  updateCategory: async (slug: string, data: { name: string; slug: string }): Promise<Category> => {
    const response = await axiosInstance.put(`/products/categories/${slug}/update/`, data);
    return response.data;
  },

  deleteCategory: async (slug: string): Promise<void> => {
    await axiosInstance.delete(`/products/categories/${slug}/delete/`);
  },
};

export const cartApi = {
  get: async (): Promise<Cart> => {
    const response = await axiosInstance.get('/cart/');
    return response.data;
  },

  add: async (
    productId: number,
    quantity: number,
    size?: string,
    color?: string
  ): Promise<Cart> => {
    const response = await axiosInstance.post('/cart/add/', {
      product_id: productId,
      quantity,
      size: size || '',
      color: color || '',
    });
    return response.data;
  },

  update: async (itemId: number, quantity: number): Promise<Cart> => {
    const response = await axiosInstance.put(`/cart/update/${itemId}/`, { quantity });
    return response.data;
  },

  remove: async (itemId: number): Promise<Cart> => {
    const response = await axiosInstance.delete(`/cart/remove/${itemId}/`);
    return response.data;
  },

  clear: async (): Promise<void> => {
    await axiosInstance.delete('/cart/clear/');
  },
};

export const ordersApi = {
  create: async (orderData: {
    customer_name: string;
    customer_email: string;
    customer_phone: string;
    shipping_address: string;
    /**
     * Which wilaya to ship to. The server prices shipping from its own table
     * (server/orders/shipping.py) and recomputes subtotal/total from the
     * database, so the client never sends money amounts.
     */
    wilaya_id: number;
    items: {
      product_id: number;
      product_name: string;
      product_price: string;
      quantity: number;
      size: string;
      color: string;
    }[];
  }): Promise<Order> => {
    const response = await axiosInstance.post('/orders/create/', orderData);
    return response.data;
  },
  getAll: async (): Promise<Order[]> => {
    const response = await axiosInstance.get('/orders/');
    return response.data;
  },
  getById: async (id: number, email?: string): Promise<Order> => {
    const url = email ? `/orders/${id}/?email=${encodeURIComponent(email)}` : `/orders/${id}/`;
    const response = await axiosInstance.get(url);
    return response.data;
  },
  track: async (token: string): Promise<Order> => {
    const response = await axiosInstance.get(`/orders/track/?token=${encodeURIComponent(token)}`);
    return response.data;
  },
};

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthTokens> => {
    const response = await axiosInstance.post('/token/', credentials);
    localStorage.setItem('access_token', response.data.access);
    localStorage.setItem('refresh_token', response.data.refresh);
    return response.data;
  },

  logout: async (): Promise<void> => {
    const accessToken = localStorage.getItem('access_token');
    if (accessToken) {
      await axiosInstance.post('/logout/');
    }
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  },

  refresh: async (refreshToken: string): Promise<AuthTokens> => {
    const response = await axiosInstance.post('/token/refresh/', {
      refresh: refreshToken,
    });
    return response.data;
  },
};

export const dashboardApi = {
  getStats: async () => {
    const response = await axiosInstance.get('/dashboard/stats/');
    return response.data;
  },
};
