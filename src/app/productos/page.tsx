import {
  discoverPublicCategories,
  publicCategoryDiscoveryQuery,
} from '@/features/catalog/category-discovery'
import { CategoryDiscoveryList } from '@/features/catalog/category-discovery-list'
import { ProductList } from '@/features/catalog/product-list'
import { projectPublicProductImages } from '@/features/catalog/product-images'
import { prisma } from '@/lib/db/prisma'

export const dynamic = 'force-dynamic'

export default async function ProductsPage() {
  const [productRecords, categoryRecords] = await Promise.all([
    prisma.product.findMany({
      where: { active: true },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        basePrice: true,
        category: { select: { name: true } },
        images: {
          select: {
            url: true,
            altText: true,
            sortOrder: true,
            storagePath: true,
            storageVerifiedAt: true,
            storageDeletePendingAt: true,
          },
          orderBy: { sortOrder: 'asc' },
        },
      },
      orderBy: { name: 'asc' },
    }),
    prisma.category.findMany(publicCategoryDiscoveryQuery),
  ])
  const products = productRecords.map(({ images, ...product }) => ({
    ...product,
    images: projectPublicProductImages(images),
  }))
  const categoryDiscovery = discoverPublicCategories(categoryRecords)

  return (
    <main className="mx-auto max-w-6xl px-5 py-12">
      <p className="text-sm font-bold uppercase tracking-[0.25em] text-brand-700">Catálogo</p>
      <h1 className="mt-2 text-4xl font-black text-slate-950">Productos disponibles</h1>
      <section className="mt-8">
        <h2 className="text-2xl font-bold text-slate-950">Categorías</h2>
        <div className="mt-4">
          <CategoryDiscoveryList discovery={categoryDiscovery} />
        </div>
      </section>
      <div className="mt-8">
        <ProductList products={products} />
      </div>
    </main>
  )
}
