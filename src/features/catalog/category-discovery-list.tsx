import Link from 'next/link'
import type { PublicCategoryDiscovery } from './category-discovery'

type CategoryDiscoveryListProps = {
  discovery: PublicCategoryDiscovery
}

export function CategoryDiscoveryList({ discovery }: CategoryDiscoveryListProps) {
  if (discovery.empty) {
    return (
      <p className="rounded-3xl border border-dashed border-slate-300 p-8 text-center text-slate-600">
        Todavía no hay categorías disponibles.{' '}
        <Link href={discovery.productListHref} className="font-semibold text-brand-700 underline">
          Ver todos los productos
        </Link>
      </p>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {discovery.categories.map((category) => (
        <article
          key={category.slug}
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">Categoría</p>
          <h3 className="mt-3 text-xl font-bold text-slate-950">{category.name}</h3>
          {category.description ? (
            <p className="mt-3 text-sm leading-6 text-slate-600">{category.description}</p>
          ) : null}
        </article>
      ))}
    </div>
  )
}
