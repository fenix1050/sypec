'use client'

import { useState } from 'react'
import type { CartProduct } from './cart-types'
import { useCartStore } from './cart-store'

export function AddToCartButton({ product }: { product: CartProduct }) {
  const addItem = useCartStore((state) => state.addItem)
  const [added, setAdded] = useState(false)

  function handleAddItem() {
    addItem(product)
    setAdded(true)
  }

  return (
    <div className="inline-flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={handleAddItem}
        className="rounded-full bg-brand-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-900"
      >
        {added ? 'Agregado al carrito' : 'Agregar al carrito'}
      </button>
      <p className="sr-only" role="status">
        {added ? `${product.name} fue agregado al carrito.` : ''}
      </p>
    </div>
  )
}
