import { describe, expect, it } from 'vitest'
import { productFormSchema } from '@/lib/validations/product'

describe('productFormSchema', () => {
  const validProduct = {
    name: 'Aire acondicionado split 12.000 BTU',
    slug: 'aire-acondicionado-split-12000-btu',
    description: 'Equipo split frio calor para ambientes medianos.',
    basePrice: '2850000',
    stock: '8',
    trackStock: true,
    categoryId: 'category-1',
    active: true,
    featured: true,
    promoPrice: '2500000',
    promoStartsAt: '2026-08-01',
    promoEndsAt: '2026-08-31',
    wholesalePrice: '2600000',
    wholesaleMinQuantity: '3',
  }

  it('parses creation and edit fields including optional promo, wholesale, and featured fields', () => {
    const parsed = productFormSchema.parse(validProduct)

    expect(parsed).toMatchObject({
      name: validProduct.name,
      slug: validProduct.slug,
      description: validProduct.description,
      basePrice: 2850000,
      stock: 8,
      trackStock: true,
      categoryId: 'category-1',
      active: true,
      featured: true,
      promoPrice: 2500000,
      wholesalePrice: 2600000,
      wholesaleMinQuantity: 3,
    })
    expect(parsed.promoStartsAt).toBeInstanceOf(Date)
    expect(parsed.promoEndsAt).toBeInstanceOf(Date)
  })

  it('converts empty optional numeric and date fields to null', () => {
    const parsed = productFormSchema.parse({
      ...validProduct,
      promoPrice: '',
      promoStartsAt: '',
      promoEndsAt: '',
      wholesalePrice: '',
      wholesaleMinQuantity: '',
      featured: false,
    })

    expect(parsed.promoPrice).toBeNull()
    expect(parsed.promoStartsAt).toBeNull()
    expect(parsed.promoEndsAt).toBeNull()
    expect(parsed.wholesalePrice).toBeNull()
    expect(parsed.wholesaleMinQuantity).toBeNull()
    expect(parsed.featured).toBe(false)
  })

  it('parses formatted PYG price fields as integer guaranies', () => {
    const parsed = productFormSchema.parse({
      ...validProduct,
      basePrice: 'Gs 2.850.000',
      promoPrice: 'Gs. 2.500.000',
      wholesalePrice: '2.600.000',
    })

    expect(parsed.basePrice).toBe(2850000)
    expect(parsed.promoPrice).toBe(2500000)
    expect(parsed.wholesalePrice).toBe(2600000)
  })

  it('rejects decimal and comma price formats', () => {
    expect(() => productFormSchema.parse({ ...validProduct, basePrice: '10.5' })).toThrow()
    expect(() => productFormSchema.parse({ ...validProduct, promoPrice: '5,500' })).toThrow()
    expect(() => productFormSchema.parse({ ...validProduct, wholesalePrice: 'Gs 5,500' })).toThrow()
  })

  it('requires wholesale price and minimum quantity together', () => {
    expect(() =>
      productFormSchema.parse({
        ...validProduct,
        wholesalePrice: '2600000',
        wholesaleMinQuantity: '',
      })
    ).toThrow()

    expect(() =>
      productFormSchema.parse({ ...validProduct, wholesalePrice: '', wholesaleMinQuantity: '3' })
    ).toThrow()
  })

  it('requires wholesale minimum quantity to be an integer greater than or equal to 1', () => {
    expect(() => productFormSchema.parse({ ...validProduct, wholesaleMinQuantity: '0' })).toThrow()
    expect(() =>
      productFormSchema.parse({ ...validProduct, wholesaleMinQuantity: '2.5' })
    ).toThrow()
  })

  it('requires prices to be positive integers', () => {
    expect(() => productFormSchema.parse({ ...validProduct, basePrice: '0' })).toThrow()
    expect(() => productFormSchema.parse({ ...validProduct, promoPrice: '-1' })).toThrow()
    expect(() => productFormSchema.parse({ ...validProduct, wholesalePrice: '10.5' })).toThrow()
  })

  it('rejects promo ranges where the start date is after the end date', () => {
    expect(() =>
      productFormSchema.parse({
        ...validProduct,
        promoStartsAt: '2026-09-01',
        promoEndsAt: '2026-08-31',
      })
    ).toThrow()
  })
})
