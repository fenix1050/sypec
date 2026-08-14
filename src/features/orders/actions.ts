'use server'

import { prisma } from '@/lib/db/prisma'
import { headers } from 'next/headers'
import { assertSameOrigin } from '@/features/admin/auth/origin'
import { createOrderInputSchema, type CreateOrderInput } from '@/lib/validations/order'
import { applyStockDecrement } from '@/features/catalog/stock'
import { calculateOrderTotal } from './order-calculations'
import { buildOrderItemSnapshot } from './order-item-snapshot'
import { buildWhatsAppOrderMessage, buildWhatsAppUrl } from './whatsapp-message'

export async function createOrder(input: CreateOrderInput) {
  const requestHeaders = await headers()
  assertSameOrigin({ origin: requestHeaders.get('origin'), host: requestHeaders.get('host') })
  const parsed = createOrderInputSchema.parse(input)
  const items = Array.from(
    parsed.items
      .reduce((byProduct, item) => {
        byProduct.set(item.productId, (byProduct.get(item.productId) ?? 0) + item.quantity)
        return byProduct
      }, new Map<string, number>())
      .entries()
  ).map(([productId, quantity]) => ({ productId, quantity }))
  const productIds = items.map((item) => item.productId)
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, active: true },
    include: {
      category: true,
      images: {
        orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }, { createdAt: 'asc' }],
        take: 1,
      },
    },
  })

  const snapshots = items.map((item) => {
    const product = products.find((candidate) => candidate.id === item.productId)
    if (!product) throw new Error('Uno de los productos ya no está disponible.')

    applyStockDecrement(product, item.quantity)

    return buildOrderItemSnapshot({
      product: {
        ...product,
        categoryName: product.category.name,
        imageUrl: product.images[0]?.url,
      },
      quantity: item.quantity,
    })
  })

  const total = calculateOrderTotal(snapshots)
  const messageItems = snapshots.map((item) => ({
    productId: item.productId,
    name: item.productNameSnapshot,
    unitPrice: item.unitPrice,
    quantity: item.quantity,
  }))
  const message = buildWhatsAppOrderMessage({ ...parsed, items: messageItems })

  const order = await prisma.$transaction(async (tx) => {
    for (const item of items) {
      const product = products.find((candidate) => candidate.id === item.productId)
      if (!product) throw new Error('Uno de los productos ya no está disponible.')

      if (!product.trackStock) continue

      const update = await tx.product.updateMany({
        where: { id: product.id, active: true, trackStock: true, stock: { gte: item.quantity } },
        data: { stock: { decrement: item.quantity } },
      })

      if (update.count !== 1) throw new Error('No hay stock suficiente para uno de los productos.')
    }

    return tx.order.create({
      data: {
        customerName: parsed.customerName,
        customerPhone: parsed.customerPhone,
        deliveryArea: parsed.deliveryArea,
        notes: parsed.notes,
        total,
        whatsappMessage: message,
        items: {
          create: snapshots,
        },
      },
    })
  })

  return { orderId: order.id, whatsappUrl: buildWhatsAppUrl(message) }
}
