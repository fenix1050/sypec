import { z } from 'zod'

export const orderItemInputSchema = z.object({
  productId: z.string().min(1, 'Selecciona un producto válido.'),
  quantity: z
    .number()
    .int('La cantidad debe ser un número entero.')
    .positive('La cantidad debe ser mayor a cero.')
    .max(99, 'La cantidad máxima por producto es 99.'),
})

export const createOrderInputSchema = z.object({
  customerName: z
    .string()
    .min(2, 'Ingresa nombre y apellido.')
    .max(80, 'El nombre no puede superar 80 caracteres.'),
  customerPhone: z
    .string()
    .min(6, 'Ingresa un teléfono válido.')
    .max(30, 'El teléfono no puede superar 30 caracteres.'),
  deliveryArea: z
    .string()
    .max(120, 'La zona de entrega no puede superar 120 caracteres.')
    .optional(),
  notes: z.string().max(500, 'Las notas no pueden superar 500 caracteres.').optional(),
  items: z.array(orderItemInputSchema).min(1, 'Agrega al menos un producto al pedido.'),
})

export type CreateOrderInput = z.infer<typeof createOrderInputSchema>
