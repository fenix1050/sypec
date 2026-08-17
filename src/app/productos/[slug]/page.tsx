import { notFound } from 'next/navigation'
import { AddToCartButton } from '@/features/cart/add-to-cart-button'
import { projectPublicProductImages } from '@/features/catalog/product-images'
import { PublicProductImage } from '@/features/catalog/public-product-image'
import { resolveEffectivePrice } from '@/features/catalog/pricing'
import { formatGs } from '@/utils/currency'
import { prisma } from '@/lib/db/prisma'

export const dynamic = 'force-dynamic'

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const product = await prisma.product.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      basePrice: true,
      wholesalePrice: true,
      wholesaleMinQuantity: true,
      promoPrice: true,
      promoStartsAt: true,
      promoEndsAt: true,
      active: true,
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
  })

  if (!product || !product.active) notFound()

  const { unitPrice } = resolveEffectivePrice(product, 1)
  const images = projectPublicProductImages(product.images)
  const primaryImage = images[0]

  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-5 py-12 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="rounded-[2rem] bg-gradient-to-br from-brand-900 to-brand-700 p-8 text-white">
        <div className="grid gap-3">
          {images.length > 0 ? (
            images.map((image) => (
              <PublicProductImage
                key={image.url}
                url={image.url}
                alt={image.altText ?? product.name}
                className="aspect-[4/3] w-full rounded-2xl bg-brand-800 object-cover"
              />
            ))
          ) : (
            <PublicProductImage
              alt={product.name}
              className="flex aspect-[4/3] w-full items-center justify-center rounded-2xl bg-brand-800 px-4 text-center text-sm font-medium text-brand-100"
            />
          )}
        </div>
        <p className="text-sm uppercase tracking-[0.25em] text-brand-100">
          {product.category.name}
        </p>
        <p className="mt-8 text-4xl font-black">{formatGs(unitPrice)}</p>
      </div>
      <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-4xl font-black text-slate-950">{product.name}</h1>
        <p className="mt-5 text-lg leading-8 text-slate-600">{product.description}</p>
        <div className="mt-8">
          <AddToCartButton
            product={{
              id: product.id,
              name: product.name,
              slug: product.slug,
              price: unitPrice,
              imageUrl: primaryImage?.url ?? null,
              imageAlt: primaryImage?.altText ?? product.name,
            }}
          />
        </div>
      </section>
    </main>
  )
}
