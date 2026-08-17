'use client'

import Link from 'next/link'
import { getCartCount } from './cart-calculations'
import { useCartStore } from './cart-store'

export function CartLink({ className }: { className?: string }) {
  const count = useCartStore((state) => getCartCount(state.items))
  const itemLabel = count === 1 ? 'producto' : 'productos'

  return (
    <Link href="/carrito" className={className} aria-label={`Carrito: ${count} ${itemLabel}`}>
      Carrito <span aria-hidden="true">({count})</span>
    </Link>
  )
}
