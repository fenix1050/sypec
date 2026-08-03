"use client";

import type { CartProduct } from "./cart-types";
import { useCartStore } from "./cart-store";

export function AddToCartButton({ product }: { product: CartProduct }) {
  const addItem = useCartStore((state) => state.addItem);

  return (
    <button
      type="button"
      onClick={() => addItem(product)}
      className="rounded-full bg-brand-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-900"
    >
      Agregar al carrito
    </button>
  );
}
