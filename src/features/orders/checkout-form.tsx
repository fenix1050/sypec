'use client'

import { useState, useTransition, type FormEvent } from 'react'
import { PublicProductImage } from '@/features/catalog/public-product-image'
import { formatGs } from '@/utils/currency'
import { getCartTotal } from '@/features/cart/cart-calculations'
import { getCartItemImage } from '@/features/cart/cart-item-image'
import { useCartStore } from '@/features/cart/cart-store'
import { createOrder } from './actions'

export function CheckoutForm() {
  const items = useCartStore((state) => state.items)
  const clear = useCartStore((state) => state.clear)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    setError(null)

    startTransition(async () => {
      try {
        const result = await createOrder({
          customerName: String(formData.get('customerName') ?? ''),
          customerPhone: String(formData.get('customerPhone') ?? ''),
          deliveryArea: String(formData.get('deliveryArea') ?? '') || undefined,
          notes: String(formData.get('notes') ?? '') || undefined,
          items: items.map((item) => ({ productId: item.id, quantity: item.quantity })),
        })
        clear()
        window.location.href = result.whatsappUrl
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : 'No se pudo crear el pedido.')
      }
    })
  }

  if (items.length === 0) {
    return (
      <p className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center">
        Agrega productos al carrito antes de confirmar el pedido.
      </p>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="grid gap-4">
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Nombre y apellido
            <input
              name="customerName"
              required
              className="rounded-xl border border-slate-300 px-4 py-3 font-normal"
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Teléfono
            <input
              name="customerPhone"
              required
              className="rounded-xl border border-slate-300 px-4 py-3 font-normal"
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Zona de entrega
            <input
              name="deliveryArea"
              className="rounded-xl border border-slate-300 px-4 py-3 font-normal"
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Notas
            <textarea
              name="notes"
              rows={4}
              className="rounded-xl border border-slate-300 px-4 py-3 font-normal"
            />
          </label>
        </div>
        {error ? (
          <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>
        ) : null}
      </div>
      <aside className="h-fit rounded-3xl bg-brand-900 p-6 text-white">
        <p className="text-sm uppercase tracking-[0.2em] text-brand-100">Resumen</p>
        <ul className="mt-4 space-y-3">
          {items.map((item) => {
            const image = getCartItemImage(item)

            return (
              <li key={item.id} className="flex items-center gap-3 text-sm">
                <PublicProductImage
                  url={image.url ?? undefined}
                  alt={image.alt}
                  fallbackLabel={image.fallbackLabel}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-800 px-1 text-center text-[10px] font-semibold text-brand-100 object-cover"
                />
                <span>
                  {item.quantity} x {item.name}
                </span>
              </li>
            )
          })}
        </ul>
        <p className="mt-2 text-3xl font-bold">{formatGs(getCartTotal(items))}</p>
        <button
          type="submit"
          disabled={isPending}
          className="mt-6 w-full rounded-full bg-white px-5 py-3 font-semibold text-brand-900 disabled:opacity-60"
        >
          {isPending ? 'Enviando...' : 'Confirmar por WhatsApp'}
        </button>
      </aside>
    </form>
  )
}
