import { ProductCard } from './product-card'

type ProductListProps = {
  products: Array<{
    id: string
    name: string
    slug: string
    description: string
    basePrice: number
    images: Array<{ url: string; altText: string | null }>
    category?: { name: string }
  }>
}

export function ProductList({ products }: ProductListProps) {
  if (products.length === 0) {
    return (
      <p className="rounded-3xl border border-dashed border-slate-300 p-8 text-center text-slate-600">
        No hay productos disponibles.
      </p>
    )
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}
