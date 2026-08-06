import { describe, expect, it } from 'vitest'
import { categoryFormSchema } from '@/lib/validations/category'

describe('categoryFormSchema', () => {
  it('parses the minimal admin category form with defaults', () => {
    const parsed = categoryFormSchema.parse({
      name: 'Herramientas eléctricas',
      slug: 'herramientas-electricas',
    })

    expect(parsed).toEqual({
      name: 'Herramientas eléctricas',
      slug: 'herramientas-electricas',
      active: true,
      sortOrder: 0,
    })
  })

  it('accepts optional description and explicit active state', () => {
    const parsed = categoryFormSchema.parse({
      name: 'Sanitarios',
      slug: 'sanitarios',
      description: 'Productos para baño y cocina.',
      active: false,
    })

    expect(parsed).toMatchObject({
      description: 'Productos para baño y cocina.',
      active: false,
    })
  })

  it('converts an empty description to undefined', () => {
    const parsed = categoryFormSchema.parse({
      name: 'Pinturas',
      slug: 'pinturas',
      description: '',
    })

    expect(parsed.description).toBeUndefined()
  })

  it('rejects slugs outside the product slug contract', () => {
    expect(() =>
      categoryFormSchema.parse({ name: 'Herramientas', slug: 'Herramientas Electricas' })
    ).toThrow()
  })
})
