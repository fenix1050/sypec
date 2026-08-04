'use client'

import { create } from 'zustand'
import type { CartItem, CartProduct } from './cart-types'

type CartState = {
  items: CartItem[]
  addItem: (product: CartProduct) => void
  removeItem: (productId: string) => void
  setQuantity: (productId: string, quantity: number) => void
  clear: () => void
}

export const useCartStore = create<CartState>((set) => ({
  items: [],
  addItem: (product) =>
    set((state) => {
      const existing = state.items.find((item) => item.id === product.id)
      if (existing) {
        return {
          items: state.items.map((item) =>
            item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
          ),
        }
      }

      return { items: [...state.items, { ...product, quantity: 1 }] }
    }),
  removeItem: (productId) =>
    set((state) => ({ items: state.items.filter((item) => item.id !== productId) })),
  setQuantity: (productId, quantity) =>
    set((state) => ({
      items: state.items
        .map((item) =>
          item.id === productId ? { ...item, quantity: Math.max(1, quantity) } : item
        )
        .filter((item) => item.quantity > 0),
    })),
  clear: () => set({ items: [] }),
}))
