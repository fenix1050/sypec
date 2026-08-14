import Link from 'next/link'
import { PublicProductImage } from './public-product-image'
import { formatGs } from '@/utils/currency'

type ProductCardProps = {
  product: {
    name: string
    slug: string
    description: string
    basePrice: number
    images: Array<{ url: string; altText: string | null }>
    category?: { name: string }
  }
}

export function ProductCard({ product }: ProductCardProps) {
  const image = product.images[0]

  return (
    <article className="group rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <PublicProductImage
        url={image?.url}
        alt={image?.altText ?? product.name}
        className="mb-5 flex aspect-[4/3] w-full items-center justify-center rounded-2xl bg-slate-100 object-cover px-4 text-center text-sm font-medium text-slate-500"
      />
      <div className="flex min-h-56 flex-col justify-between">
        <div>
          {product.category ? (
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-700">
              {product.category.name}
            </p>
          ) : null}
          <h2 className="mt-3 text-xl font-bold text-slate-950">{product.name}</h2>
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
            {product.description}
          </p>
        </div>
        <div className="mt-6 flex items-center justify-between gap-4">
          <p className="text-lg font-bold text-brand-700">{formatGs(product.basePrice)}</p>
          <Link
            href={`/productos/${product.slug}`}
            className="rounded-full border border-brand-700 px-4 py-2 text-sm font-semibold text-brand-700 transition group-hover:bg-brand-700 group-hover:text-white"
          >
            Ver detalle
          </Link>
        </div>
      </div>
    </article>
  )
}
