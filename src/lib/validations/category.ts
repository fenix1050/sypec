import { z } from 'zod'

const emptyToUndefined = (value: unknown) => (value === '' || value == null ? undefined : value)

const slugSchema = z
  .string()
  .min(2, 'El slug debe tener al menos 2 caracteres.')
  .max(140, 'El slug no puede superar 140 caracteres.')
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'El slug solo puede usar minúsculas, números y guiones.')

export const categoryFormSchema = z.object({
  name: z
    .string()
    .min(2, 'El nombre debe tener al menos 2 caracteres.')
    .max(120, 'El nombre no puede superar 120 caracteres.'),
  slug: slugSchema,
  description: z.preprocess(
    emptyToUndefined,
    z.string().max(500, 'La descripción no puede superar 500 caracteres.').optional()
  ),
  active: z.boolean().default(true),
  sortOrder: z.coerce.number().int('El orden debe ser un número entero.').default(0),
})

export type CategoryFormInput = z.infer<typeof categoryFormSchema>
