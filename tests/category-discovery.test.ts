import { describe, expect, it } from 'vitest'
import {
  discoverPublicCategories,
  publicCategoryDiscoveryQuery,
} from '@/features/catalog/category-discovery'

describe('public category discovery', () => {
  it('queries and presents active categories in visitor sort order', () => {
    expect(publicCategoryDiscoveryQuery).toEqual({
      where: { active: true },
      select: {
        name: true,
        slug: true,
        description: true,
        active: true,
        sortOrder: true,
      },
      orderBy: { sortOrder: 'asc' },
    })

    expect(
      discoverPublicCategories([
        { name: 'Cemento', slug: 'cemento', description: null, active: true, sortOrder: 20 },
        {
          name: 'Varillas',
          slug: 'varillas',
          description: 'Acero para obra',
          active: true,
          sortOrder: 10,
        },
      ])
    ).toEqual({
      categories: [
        { name: 'Varillas', slug: 'varillas', description: 'Acero para obra' },
        { name: 'Cemento', slug: 'cemento', description: null },
      ],
      empty: false,
      productListHref: '/productos',
    })
  })

  it('hides inactive categories from public discovery', () => {
    expect(
      discoverPublicCategories([
        { name: 'Visible', slug: 'visible', description: null, active: true, sortOrder: 1 },
        { name: 'Oculta', slug: 'oculta', description: null, active: false, sortOrder: 0 },
      ]).categories
    ).toEqual([{ name: 'Visible', slug: 'visible', description: null }])
  })

  it('keeps product-list access in the empty category state', () => {
    expect(discoverPublicCategories([])).toEqual({
      categories: [],
      empty: true,
      productListHref: '/productos',
    })
  })
})
