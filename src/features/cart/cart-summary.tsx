'use client'

import Link from 'next/link'
import { PublicProductImage } from '@/features/catalog/public-product-image'
import { formatGs } from '@/utils/currency'
import { getCartTotal } from './cart-calculations'
import { getCartItemImage } from './cart-item-image'
import { useCartStore } from './cart-store'

export function CartSummary() {
  const items = useCartStore((state) => state.items)
  const removeItem = useCartStore((state) => state.removeItem)
  const setQuantity = useCartStore((state) => state.setQuantity)
  const total = getCartTotal(items)

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <p className="text-lg font-semibold text-slate-900">Tu carrito está vacío.</p>
        <Link
          href="/productos"
          className="mt-4 inline-flex rounded-full bg-brand-700 px-5 py-3 text-white"
        >
          Ver productos
        </Link>
      </div>
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        {items.map((item) => {
          const image = getCartItemImage(item)

          return (
            <article
              key={item.id}
              className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <PublicProductImage
                    url={image.url ?? undefined}
                    alt={image.alt}
                    fallbackLabel={image.fallbackLabel}
                    className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-slate-100 px-2 text-center text-xs font-semibold text-slate-500 object-cover"
                  />
                  <div>
                    <h2 className="font-semibold text-slate-950">{item.name}</h2>
                    <p className="text-sm text-slate-600">{formatGs(item.price)} c/u</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(event) => setQuantity(item.id, Number(event.target.value))}
                    className="w-20 rounded-xl border border-slate-300 px-3 py-2"
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="text-sm font-semibold text-red-700"
                  >
                    Quitar
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </div>
      <aside className="h-fit rounded-3xl bg-brand-900 p-6 text-white">
        <p className="text-sm uppercase tracking-[0.2em] text-brand-100">Total</p>
        <p className="mt-2 text-3xl font-bold">{formatGs(total)}</p>
        <Link
          href="/pedido"
          className="mt-6 inline-flex w-full justify-center rounded-full bg-white px-5 py-3 font-semibold text-brand-900"
        >
          Continuar pedido
        </Link>
      </aside>
    </div>
  )
}
