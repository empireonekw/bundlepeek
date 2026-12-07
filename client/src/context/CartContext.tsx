import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CartItem, Product } from '../types';

interface CartState {
  items: CartItem[];
  count: number;
  subtotal: number;
  add: (p: Product, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

const KEY = 'cart:v1';
const MAX_QTY = 20;
const CartContext = createContext<CartState | null>(null);

function load(): CartItem[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(load);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo<CartState>(() => {
    const limit = (qty: number, stock: number) => Math.max(1, Math.min(qty, stock, MAX_QTY));
    return {
      items,
      count: items.reduce((n, i) => n + i.quantity, 0),
      subtotal: items.reduce((s, i) => s + i.price * i.quantity, 0),
      add: (p, qty = 1) =>
        setItems((prev) => {
          const existing = prev.find((i) => i.productId === p._id);
          if (existing) {
            return prev.map((i) => (i.productId === p._id ? { ...i, quantity: limit(i.quantity + qty, p.stock) } : i));
          }
          return [
            ...prev,
            { productId: p._id, slug: p.slug, name: p.name, price: p.price, image: p.images[0], stock: p.stock, quantity: limit(qty, p.stock) },
          ];
        }),
      setQty: (id, qty) => setItems((prev) => prev.map((i) => (i.productId === id ? { ...i, quantity: limit(qty, i.stock) } : i))),
      remove: (id) => setItems((prev) => prev.filter((i) => i.productId !== id)),
      clear: () => setItems([]),
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartState {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
