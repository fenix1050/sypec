import type { CartItem } from './cart-types'

export function getCartItemImage(item: Pick<CartItem, 'imageUrl' | 'imageAlt' | 'slug'>) {
  return {
    url: item.imageUrl,
    alt: item.imageAlt,
    fallbackLabel: `Ref.: ${item.slug}`,
  }
}
