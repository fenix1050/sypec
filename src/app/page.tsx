import Link from 'next/link'
import { ProductList } from '@/features/catalog/product-list'
import { prisma } from '@/lib/db/prisma'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const products = await prisma.product.findMany({
    where: { active: true },
    include: { category: true },
    orderBy: { createdAt: 'desc' },
    take: 3,
  })

  return (
    <main>
      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-brand-700">Paraguay</p>
          <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-950 sm:text-6xl">
            Equipos y accesorios listos para cotizar.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
            Catálogo rápido para consultar precios en guaraníes, armar un carrito y enviar el pedido
            por WhatsApp.
          </p>
          <Link
            href="/productos"
            className="mt-8 inline-flex rounded-full bg-brand-700 px-6 py-3 font-semibold text-white shadow-sm hover:bg-brand-900"
          >
            Explorar catálogo
          </Link>
        </div>
        <div className="rounded-[2rem] bg-brand-900 p-8 text-white shadow-xl">
          <p className="text-sm uppercase tracking-[0.25em] text-brand-100">Venta asistida</p>
          <p className="mt-6 text-3xl font-bold">
            Pedido simple, confirmación directa y precios claros en Gs.
          </p>
        </div>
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
