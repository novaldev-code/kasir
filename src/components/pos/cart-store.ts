"use client";

import { create } from "zustand";

type CartItem = {
  productId: number;
  name: string;
  price: number;
  qty: number;
};

type CartState = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "qty">) => void;
  setQty: (productId: number, qty: number) => void;
  removeItem: (productId: number) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>((set) => ({
  items: [],
  addItem: (item) =>
    set((state) => {
      const existing = state.items.find((current) => current.productId === item.productId);
      if (existing) {
        return {
          items: state.items.map((current) =>
            current.productId === item.productId
              ? { ...current, qty: current.qty + 1 }
              : current,
          ),
        };
      }

      return {
        items: [...state.items, { ...item, qty: 1 }],
      };
    }),
  setQty: (productId, qty) =>
    set((state) => ({
      items:
        qty <= 0
          ? state.items.filter((item) => item.productId !== productId)
          : state.items.map((item) =>
              item.productId === productId ? { ...item, qty } : item,
            ),
    })),
  removeItem: (productId) =>
    set((state) => ({
      items: state.items.filter((item) => item.productId !== productId),
    })),
  clear: () => set({ items: [] }),
}));
