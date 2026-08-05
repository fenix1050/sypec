import { z } from 'zod'

export const productFormSchema = z.object({
  name: z
    .string()
    .min(2, 'El nombre debe tener al menos 2 caracteres.')
    .max(120, 'El nombre no puede superar 120 caracteres.'),
  slug: z
    .string()
    .min(2, 'El slug debe tener al menos 2 caracteres.')
    .max(140, 'El slug no puede superar 140 caracteres.')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'El slug solo puede usar minúsculas, números y guiones.'),
  description: z
    .string()
    .min(5, 'La descripción debe tener al menos 5 caracteres.')
    .max(1000, 'La descripción no puede superar 1000 caracteres.'),
  basePrice: z.coerce
    .number()
    .int('El precio debe ser un número entero.')
    .positive('El precio debe ser mayor a cero.'),
  stock: z.coerce
    .number()
    .int('El stock debe ser un número entero.')
    .min(0, 'El stock no puede ser negativo.'),
  trackStock: z.coerce.boolean().default(true),
  categoryId: z.string().min(1, 'Selecciona una categoría.'),
  active: z.coerce.boolean().default(true),
})

export type ProductFormInput = z.infer<typeof productFormSchema>
