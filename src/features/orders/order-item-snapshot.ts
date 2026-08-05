import {
  resolveEffectivePrice,
  type PriceableProduct,
  type PricingType,
} from '@/features/catalog/pricing'

export type SnapshotProduct = PriceableProduct & {
  id: string
  name: string
  slug?: string | null
  categoryName?: string | null
  imageUrl?: string | null
}

export type OrderItemSnapshot = {
  productId: string
  productNameSnapshot: string
  productSlugSnapshot?: string | null
  categoryNameSnapshot?: string | null
  imageUrlSnapshot?: string | null
  unitPrice: number
  quantity: number
  subtotal: number
  pricingType: PricingType
}

export function buildOrderItemSnapshot({
  product,
  quantity,
  now,
}: {
  product: SnapshotProduct
  quantity: number
  now?: Date
}): OrderItemSnapshot {
  const { unitPrice, pricingType } = resolveEffectivePrice(product, quantity, now)

  return {
    productId: product.id,
    productNameSnapshot: product.name,
    productSlugSnapshot: product.slug,
    categoryNameSnapshot: product.categoryName,
    imageUrlSnapshot: product.imageUrl,
    unitPrice,
    quantity,
    subtotal: unitPrice * quantity,
    pricingType,
  }
}
