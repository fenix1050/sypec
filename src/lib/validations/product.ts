import { z } from 'zod'

const emptyToNull = (value: unknown) => (value === '' || value == null ? null : value)

const parsePygIntegerInput = (value: unknown) => {
  if (typeof value !== 'string') return value

  const trimmed = value.trim()
  if (trimmed === '') return ''

  const withoutCurrency = trimmed.replace(/^Gs\.?\s*/i, '')
  const isPygInteger = /^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(withoutCurrency)

  return isPygInteger ? Number(withoutCurrency.replace(/\./g, '')) : value
}

const positiveInteger = (fieldName: string) =>
  z.preprocess(
    parsePygIntegerInput,
    z.coerce
      .number()
      .int(`${fieldName} debe ser un número entero.`)
      .positive(`${fieldName} debe ser mayor a cero.`)
  )

const nullablePositiveInteger = (fieldName: string) =>
  z.preprocess(
    (value) => emptyToNull(parsePygIntegerInput(value)),
    positiveInteger(fieldName).nullable()
  )

const nullableDate = z.preprocess(emptyToNull, z.coerce.date().nullable())

export const productFormSchema = z
  .object({
    name: z
      .string()
      .min(2, 'El nombre debe tener al menos 2 caracteres.')
      .max(120, 'El nombre no puede superar 120 caracteres.'),
    slug: z
      .string()
      .min(2, 'El slug debe tener al menos 2 caracteres.')
      .max(140, 'El slug no puede superar 140 caracteres.')
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        'El slug solo puede usar minúsculas, números y guiones.'
      ),
    description: z
      .string()
      .min(5, 'La descripción debe tener al menos 5 caracteres.')
      .max(1000, 'La descripción no puede superar 1000 caracteres.'),
    basePrice: positiveInteger('El precio'),
    stock: z.coerce
      .number()
      .int('El stock debe ser un número entero.')
      .min(0, 'El stock no puede ser negativo.'),
    trackStock: z.boolean().default(true),
    categoryId: z.string().min(1, 'Selecciona una categoría.'),
    active: z.boolean().default(true),
    featured: z.boolean().default(false),
    promoPrice: nullablePositiveInteger('El precio promocional'),
    promoStartsAt: nullableDate,
    promoEndsAt: nullableDate,
    wholesalePrice: nullablePositiveInteger('El precio mayorista'),
    wholesaleMinQuantity: z.preprocess(
      emptyToNull,
      z.coerce
        .number()
        .int('La cantidad mínima mayorista debe ser un número entero.')
        .min(1, 'La cantidad mínima mayorista debe ser mayor o igual a 1.')
        .nullable()
    ),
  })
  .superRefine((product, context) => {
    const hasWholesalePrice = product.wholesalePrice !== null
    const hasWholesaleMinQuantity = product.wholesaleMinQuantity !== null

    if (hasWholesalePrice !== hasWholesaleMinQuantity) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'El precio mayorista y la cantidad mínima deben cargarse juntos.',
        path: hasWholesalePrice ? ['wholesaleMinQuantity'] : ['wholesalePrice'],
      })
    }

    if (
      product.promoStartsAt !== null &&
      product.promoEndsAt !== null &&
      product.promoStartsAt > product.promoEndsAt
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'La fecha de inicio de promoción no puede ser posterior a la fecha de fin.',
        path: ['promoStartsAt'],
      })
    }
  })

export type ProductFormInput = z.infer<typeof productFormSchema>
