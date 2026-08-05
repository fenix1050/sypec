import { notFound } from 'next/navigation'
import { AddToCartButton } from '@/features/cart/add-to-cart-button'
import { resolveEffectivePrice } from '@/features/catalog/pricing'
import { formatGs } from '@/utils/currency'
import { prisma } from '@/lib/db/prisma'

export const dynamic = 'force-dynamic'

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const product = await prisma.product.findUnique({ where: { slug }, include: { category: true } })

  if (!product || !product.active) notFound()

  const { unitPrice } = resolveEffectivePrice(product, 1)

  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-5 py-12 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="rounded-[2rem] bg-gradient-to-br from-brand-900 to-brand-700 p-8 text-white">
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
            }}
          />
        </div>
      </section>
    </main>
  )
}
