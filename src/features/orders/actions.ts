"use server";

import { prisma } from "@/lib/db/prisma";
import { createOrderInputSchema, type CreateOrderInput } from "@/lib/validations/order";
import { calculateOrderTotal } from "./order-calculations";
import { buildWhatsAppOrderMessage, buildWhatsAppUrl } from "./whatsapp-message";

export async function createOrder(input: CreateOrderInput) {
  const parsed = createOrderInputSchema.parse(input);
  const productIds = parsed.items.map((item) => item.productId);
  const products = await prisma.product.findMany({ where: { id: { in: productIds }, active: true } });

  const pricedItems = parsed.items.map((item) => {
    const product = products.find((candidate) => candidate.id === item.productId);
    if (!product) throw new Error("Uno de los productos ya no está disponible.");

    return {
      productId: product.id,
      name: product.name,
      unitPrice: product.price,
      quantity: item.quantity
    };
  });

  const total = calculateOrderTotal(pricedItems);

  const order = await prisma.order.create({
    data: {
      customerName: parsed.customerName,
      customerPhone: parsed.customerPhone,
      deliveryArea: parsed.deliveryArea,
      notes: parsed.notes,
      total,
      items: {
        create: pricedItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.unitPrice * item.quantity
        }))
      }
    }
  });

  const message = buildWhatsAppOrderMessage({ ...parsed, items: pricedItems });

  return { orderId: order.id, whatsappUrl: buildWhatsAppUrl(message) };
}
