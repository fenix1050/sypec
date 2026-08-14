import Link from 'next/link'
import { TemporaryAsset } from '@/components/public/temporary-asset'
import {
  discoverPublicCategories,
  publicCategoryDiscoveryQuery,
} from '@/features/catalog/category-discovery'
import { CategoryDiscoveryList } from '@/features/catalog/category-discovery-list'
import { ProductList } from '@/features/catalog/product-list'
import { projectPublicProductImages } from '@/features/catalog/product-images'
import { readPublicSiteSettings } from '@/features/site-settings/public-data'
import { resolveCommercialActions } from '@/features/site-settings/public-commercial-experience'
import { prisma } from '@/lib/db/prisma'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const [productRecords, settings, categoryRecords] = await Promise.all([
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
      orderBy: { createdAt: 'desc' },
      take: 3,
    }),
    readPublicSiteSettings(),
    prisma.category.findMany(publicCategoryDiscoveryQuery),
  ])
  const products = productRecords.map(({ images, ...product }) => ({
    ...product,
    images: projectPublicProductImages(images),
  }))
  const categoryDiscovery = discoverPublicCategories(categoryRecords)
  const actions = resolveCommercialActions(settings)

  return (
    <main>
      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-brand-700">Paraguay</p>
          <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-950 sm:text-6xl">
            Materiales confiables para cada etapa de tu obra.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
            Elegí materiales, revisá precios en guaraníes y pedí una cotización directa para avanzar
            con seguridad.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={actions.catalogHref}
              className="rounded-full bg-brand-700 px-6 py-3 font-semibold text-white shadow-sm hover:bg-brand-900"
            >
              Ver catálogo
            </Link>
            {actions.quoteHref ? (
              <a
                href={actions.quoteHref}
                className="rounded-full border border-brand-700 px-6 py-3 font-semibold text-brand-700 hover:bg-brand-50"
              >
                Cotizar por WhatsApp
              </a>
            ) : null}
            <Link
              href={actions.contactHref}
              className="rounded-full px-6 py-3 font-semibold text-slate-700 hover:text-brand-700"
            >
              Contacto
            </Link>
          </div>
        </div>
        <div className="overflow-hidden rounded-[2rem] bg-brand-900 shadow-xl">
          <div className="aspect-[4/3]">
            <TemporaryAsset
              src="/site-redesign/construction-materials.svg"
              alt="Materiales para construcción"
            />
          </div>
          <p className="p-6 text-xl font-bold text-white">
            Suministros claros, atención cercana y pedidos simples.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-5 pb-16">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-brand-700">
              Categorías
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-950">
              Encontrá el material que necesitás
            </h2>
          </div>
          <Link
            href={categoryDiscovery.productListHref}
            className="text-sm font-semibold text-brand-700"
          >
            Ver productos
          </Link>
        </div>
        <CategoryDiscoveryList discovery={categoryDiscovery} />
      </section>
      <section className="mx-auto max-w-6xl px-5 pb-16">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-brand-700">
              Destacados
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-950">Productos recientes</h2>
          </div>
          <Link href="/productos" className="text-sm font-semibold text-brand-700">
            Ver todos
          </Link>
        </div>
        <ProductList products={products} />
      </section>
    </main>
  )
}
