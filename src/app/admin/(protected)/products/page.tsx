import { ProductManagement } from '@/features/admin/product-management'
import { prisma } from '@/lib/db/prisma'
import { redirect } from 'next/navigation'
import { requirePermission } from '@/lib/auth/admin'

export const dynamic = 'force-dynamic'

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>
}) {
  try {
    await requirePermission('product:write')
  } catch {
    redirect('/admin/login')
  }

  const params = await searchParams
  const [categories, products] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
    prisma.product.findMany({
      include: { category: true, images: { orderBy: { sortOrder: 'asc' } } },
      orderBy: { createdAt: 'desc' },
    }),
  ])

  return (
    <ProductManagement categories={categories} products={products} editProductId={params.edit} />
  )
}
