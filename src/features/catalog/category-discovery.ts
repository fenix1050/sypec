type CategoryDiscoverySource = {
  name: string
  slug: string
  description: string | null
  active: boolean
  sortOrder: number
}

export type PublicCategoryDiscovery = {
  categories: Array<{
    name: string
    slug: string
    description: string | null
  }>
  empty: boolean
  productListHref: '/productos'
}

export const publicCategoryDiscoveryQuery = {
  where: { active: true },
  select: {
    name: true,
    slug: true,
    description: true,
    active: true,
    sortOrder: true,
  },
  orderBy: { sortOrder: 'asc' },
} as const

export function discoverPublicCategories(
  categories: CategoryDiscoverySource[]
): PublicCategoryDiscovery {
  const discovered = categories
    .filter((category) => category.active)
    .sort((left, right) => left.sortOrder - right.sortOrder)
    .map(({ name, slug, description }) => ({ name, slug, description }))

  return {
    categories: discovered,
    empty: discovered.length === 0,
    productListHref: '/productos',
  }
}
