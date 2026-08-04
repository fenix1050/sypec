import { describe, expect, it } from 'vitest'
import { getCartCount, getCartItemSubtotal, getCartTotal } from '@/features/cart/cart-calculations'
import { calculateOrderTotal } from '@/features/orders/order-calculations'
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
