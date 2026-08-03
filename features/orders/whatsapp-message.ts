import { formatGs } from "@/lib/formatters/currency";
import { calculateOrderTotal, type PricedOrderItem } from "./order-calculations";

type BuildOrderMessageInput = {
  customerName: string;
  customerPhone: string;
  deliveryArea?: string | null;
  notes?: string | null;
  items: PricedOrderItem[];
};

export function buildWhatsAppOrderMessage(input: BuildOrderMessageInput) {
  const lines = [
    "Hola, quiero realizar este pedido:",
    "",
    ...input.items.map((item) => `- ${item.quantity} x ${item.name} (${formatGs(item.unitPrice)}) = ${formatGs(item.unitPrice * item.quantity)}`),
    "",
    `Total: ${formatGs(calculateOrderTotal(input.items))}`,
    "",
    `Nombre: ${input.customerName}`,
    `Teléfono: ${input.customerPhone}`
  ];

  if (input.deliveryArea) lines.push(`Zona de entrega: ${input.deliveryArea}`);
  if (input.notes) lines.push(`Notas: ${input.notes}`);

  return lines.join("\n");
}

export function buildWhatsAppUrl(message: string, phone = process.env.NEXT_PUBLIC_WHATSAPP_PHONE) {
  const base = phone ? `https://wa.me/${phone}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(message)}`;
}
