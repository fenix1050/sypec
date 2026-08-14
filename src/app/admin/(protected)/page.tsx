import Link from 'next/link'
import { formatGs } from '@/utils/currency'
import { prisma } from '@/lib/db/prisma'
import { redirect } from 'next/navigation'
import { requirePermission } from '@/lib/auth/admin'

export const dynamic = 'force-dynamic'

export default async function AdminHomePage() {
  try {
    await requirePermission('admin:all')
  } catch {
    redirect('/admin/login')
  }

  const [productCount, orderCount, pendingOrders] = await Promise.all([
    prisma.product.count(),
    prisma.order.count(),
    prisma.order.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
  ])

  return (
    <div className="grid gap-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Productos</p>
          <p className="mt-2 text-4xl font-black text-slate-950">{productCount}</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Pedidos</p>
          <p className="mt-2 text-4xl font-black text-slate-950">{orderCount}</p>
        </div>
      </div>
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-slate-950">Pedidos recientes</h2>
          <Link href="/admin/products" className="text-sm font-semibold text-brand-700">
            Gestionar productos
          </Link>
        </div>
        <div className="mt-5 grid gap-3">
          {pendingOrders.length === 0 ? (
            <p className="text-slate-600">Todavía no hay pedidos.</p>
          ) : null}
          {pendingOrders.map((order) => (
            <article key={order.id} className="rounded-2xl border border-slate-100 p-4">
              <p className="font-semibold text-slate-950">{order.customerName}</p>
              <p className="text-sm text-slate-600">
                {formatGs(order.total)} - {order.status}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
