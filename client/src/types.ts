export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number; // cents
  compareAtPrice?: number;
  images: string[];
  category: string;
  stock: number;
  active: boolean;
  featured: boolean;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  createdAt?: string;
}

export interface OrderItem {
  product: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface Address {
  name?: string;
  line1?: string;
  line2?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  country?: string;
}

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
export const ORDER_STATUSES: OrderStatus[] = ['pending', 'paid', 'shipped', 'delivered', 'cancelled', 'refunded'];

export interface Order {
  _id: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  currency: string;
  email?: string;
  phone?: string;
  shippingAddress?: Address;
  trackingNumber?: string;
  user?: { _id: string; name: string; email: string } | string | null;
  createdAt: string;
  paidAt?: string;
}

export interface StoreConfig {
  currency: string;
  shippingFlat: number;
  freeShippingThreshold: number;
  paymentsEnabled: boolean;
  paymentMode: 'mock' | 'sandbox' | 'live';
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image?: string;
  quantity: number;
  stock: number;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}
