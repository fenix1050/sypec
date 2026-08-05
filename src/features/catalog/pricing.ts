export type PricingType = 'BASE' | 'WHOLESALE' | 'PROMO'

export type PriceableProduct = {
  basePrice: number
  wholesalePrice?: number | null
  wholesaleMinQuantity?: number | null
  promoPrice?: number | null
  promoStartsAt?: Date | string | null
  promoEndsAt?: Date | string | null
}

export type EffectivePrice = {
  unitPrice: number
  pricingType: PricingType
}

export function resolveEffectivePrice(
  product: PriceableProduct,
  quantity: number,
  now: Date = new Date()
): EffectivePrice {
  if (isPromoActive(product, now)) {
    return { unitPrice: product.promoPrice, pricingType: 'PROMO' }
  }

  if (
    product.wholesalePrice != null &&
    product.wholesaleMinQuantity != null &&
    quantity >= product.wholesaleMinQuantity
  ) {
    return { unitPrice: product.wholesalePrice, pricingType: 'WHOLESALE' }
  }

  return { unitPrice: product.basePrice, pricingType: 'BASE' }
}

function isPromoActive(
  product: PriceableProduct,
  now: Date
): product is PriceableProduct & { promoPrice: number } {
  if (product.promoPrice == null) return false

  const startsAt = product.promoStartsAt ? new Date(product.promoStartsAt) : null
  const endsAt = product.promoEndsAt ? new Date(product.promoEndsAt) : null

  return (!startsAt || startsAt <= now) && (!endsAt || endsAt >= now)
}
