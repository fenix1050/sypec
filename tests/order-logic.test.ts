import { describe, expect, it } from 'vitest'
import { getCartCount, getCartItemSubtotal, getCartTotal } from '@/features/cart/cart-calculations'
import { resolveEffectivePrice } from '@/features/catalog/pricing'
import { applyStockDecrement, applyStockRestoration } from '@/features/catalog/stock'
import { calculateOrderTotal } from '@/features/orders/order-calculations'
import { buildOrderItemSnapshot } from '@/features/orders/order-item-snapshot'
import { buildWhatsAppOrderMessage } from '@/features/orders/whatsapp-message'

describe('cálculos del carrito', () => {
  it('calcula subtotales, total y cantidad de productos', () => {
    const items = [
      { price: 2850000, quantity: 1 },
      { price: 450000, quantity: 2 },
    ]

    expect(getCartItemSubtotal(items[1])).toBe(900000)
    expect(getCartTotal(items)).toBe(3750000)
    expect(getCartCount(items)).toBe(3)
  })
})

describe('cálculos del pedido y mensaje de WhatsApp', () => {
  const items = [
    {
      productId: 'p1',
      name: 'Aire acondicionado split 12.000 BTU',
      unitPrice: 2850000,
      quantity: 1,
    },
    { productId: 'p2', name: 'Kit instalación split', unitPrice: 450000, quantity: 2 },
  ]

  it('calcula el total del pedido con precios del servidor', () => {
    expect(calculateOrderTotal(items)).toBe(3750000)
  })

  it('construye un mensaje de pedido apto para WhatsApp', () => {
    const message = buildWhatsAppOrderMessage({
      customerName: 'María González',
      customerPhone: '0981123456',
      deliveryArea: 'Asunción',
      notes: 'Entregar de tarde',
      items,
    })

    expect(message).toContain('Hola, quiero realizar este pedido:')
    expect(message).toContain('- 2 x Kit instalación split (Gs 450.000) = Gs 900.000')
    expect(message).toContain('Total: Gs 3.750.000')
    expect(message).toContain('Zona de entrega: Asunción')
  })
})

describe('pricing logic', () => {
  const product = {
    basePrice: 100000,
    wholesalePrice: 85000,
    wholesaleMinQuantity: 4,
    promoPrice: 70000,
    promoStartsAt: null,
    promoEndsAt: null,
  }

  it('prioritizes promo price over wholesale and base price', () => {
    expect(resolveEffectivePrice(product, 10)).toEqual({ unitPrice: 70000, pricingType: 'PROMO' })
  })

  it('uses wholesale price only when the requested quantity qualifies', () => {
    const productWithoutPromo = { ...product, promoPrice: null }

    expect(resolveEffectivePrice(productWithoutPromo, 4)).toEqual({
      unitPrice: 85000,
      pricingType: 'WHOLESALE',
    })
    expect(resolveEffectivePrice(productWithoutPromo, 3)).toEqual({
      unitPrice: 100000,
      pricingType: 'BASE',
    })
  })

  it('falls back to base price when no promo or qualifying wholesale price exists', () => {
    expect(
      resolveEffectivePrice(
        {
          basePrice: 100000,
          wholesalePrice: null,
          wholesaleMinQuantity: null,
          promoPrice: null,
          promoStartsAt: null,
          promoEndsAt: null,
        },
        6
      )
    ).toEqual({ unitPrice: 100000, pricingType: 'BASE' })
  })
})

describe('stock logic', () => {
  it('decrements tracked stock and restores it on cancellation', () => {
    const product = { stock: 8, trackStock: true }

    expect(applyStockDecrement(product, 3)).toBe(5)
    expect(applyStockRestoration({ ...product, stock: 5 }, 3)).toBe(8)
  })

  it('leaves stock unchanged for untracked products', () => {
    const product = { stock: 8, trackStock: false }

    expect(applyStockDecrement(product, 3)).toBe(8)
    expect(applyStockRestoration(product, 3)).toBe(8)
  })
})

describe('order item snapshots', () => {
  it('captures product business data and calculated totals at order time', () => {
    const snapshot = buildOrderItemSnapshot({
      product: {
        id: 'p1',
        name: 'Aire acondicionado split 12.000 BTU',
        slug: 'aire-split-12000-btu',
        categoryName: 'Climatización',
        imageUrl: 'https://example.com/split.jpg',
        basePrice: 2850000,
        wholesalePrice: 2600000,
        wholesaleMinQuantity: 2,
        promoPrice: null,
        promoStartsAt: null,
        promoEndsAt: null,
      },
      quantity: 2,
    })

    expect(snapshot).toEqual({
      productId: 'p1',
      productNameSnapshot: 'Aire acondicionado split 12.000 BTU',
      productSlugSnapshot: 'aire-split-12000-btu',
      categoryNameSnapshot: 'Climatización',
      imageUrlSnapshot: 'https://example.com/split.jpg',
      unitPrice: 2600000,
      quantity: 2,
      subtotal: 5200000,
      pricingType: 'WHOLESALE',
    })
  })
})
