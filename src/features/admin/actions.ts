'use server'

import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import {
  authenticateAdmin,
  clearAdminSession,
  createAdminSession,
  requirePermission,
} from '@/lib/auth/admin'
import { loginDenied } from './auth/password'
import { assertSameOrigin } from './auth/origin'
import { prisma } from '@/lib/db/prisma'
import { categoryFormSchema } from '@/lib/validations/category'
import { productFormSchema } from '@/lib/validations/product'
import { resolveProductRemovalMode } from './product-removal'

function parseProductFormData(formData: FormData) {
  return productFormSchema.parse({
    name: formData.get('name'),
    slug: formData.get('slug'),
    description: formData.get('description'),
    basePrice: formData.get('basePrice'),
    stock: formData.get('stock'),
    trackStock: formData.get('trackStock') === 'on',
    categoryId: formData.get('categoryId'),
    active: formData.get('active') === 'on',
    featured: formData.get('featured') === 'on',
    promoPrice: formData.get('promoPrice'),
    promoStartsAt: formData.get('promoStartsAt'),
    promoEndsAt: formData.get('promoEndsAt'),
    wholesalePrice: formData.get('wholesalePrice'),
    wholesaleMinQuantity: formData.get('wholesaleMinQuantity'),
  })
}

function parseCategoryFormData(formData: FormData) {
  return categoryFormSchema.parse({
    name: formData.get('name'),
    slug: formData.get('slug'),
    description: formData.get('description'),
    active: formData.get('active') === 'on',
  })
}

async function assertRequestOrigin() {
  const requestHeaders = await headers()
  assertSameOrigin({ origin: requestHeaders.get('origin'), host: requestHeaders.get('host') })
}

export async function loginAdmin(formData: FormData) {
  await assertRequestOrigin()
  const username = String(formData.get('username') ?? '')
  const password = String(formData.get('password') ?? '')

  const user = await authenticateAdmin(username, password)
  if (!user) {
    redirect(`/admin/login?error=${loginDenied().code}`)
  }

  await createAdminSession(user.id)
  redirect('/admin')
}

export async function logoutAdmin() {
  await assertRequestOrigin()
  await clearAdminSession()
  redirect('/admin/login')
}

export async function createProduct(formData: FormData) {
  await assertRequestOrigin()
  await requirePermission('product:write')
  const parsed = parseProductFormData(formData)

  await prisma.product.create({ data: parsed })
  redirect('/admin/products')
}

export async function createCategory(formData: FormData) {
  await assertRequestOrigin()
  await requirePermission('category:write')
  const parsed = parseCategoryFormData(formData)

  await prisma.category.create({ data: parsed })
  redirect('/admin/products')
}

export async function updateProduct(formData: FormData) {
  await assertRequestOrigin()
  await requirePermission('product:write')
  const productId = String(formData.get('productId') ?? '')
  const parsed = parseProductFormData(formData)

  if (!productId) {
    throw new Error('Missing product id.')
  }

  await prisma.product.update({ where: { id: productId }, data: parsed })
  redirect('/admin/products')
}

export async function deleteProduct(formData: FormData) {
  await assertRequestOrigin()
  await requirePermission('product:write')
  const productId = String(formData.get('productId') ?? '')

  if (!productId) {
    throw new Error('Missing product id.')
  }

  const orderItemCount = await prisma.orderItem.count({ where: { productId } })
  const removalMode = resolveProductRemovalMode(orderItemCount)

  if (removalMode === 'deactivate') {
    await prisma.product.update({ where: { id: productId }, data: { active: false } })
  } else {
    await prisma.productImage.deleteMany({ where: { productId } })
    await prisma.product.delete({ where: { id: productId } })
  }

  redirect('/admin/products')
}
