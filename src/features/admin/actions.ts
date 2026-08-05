'use server'

import { redirect } from 'next/navigation'
import { clearAdminSession, createAdminSession, verifyAdminCredentials } from '@/lib/auth/admin'
import { prisma } from '@/lib/db/prisma'
import { productFormSchema } from '@/lib/validations/product'

export async function loginAdmin(formData: FormData) {
  const username = String(formData.get('username') ?? '')
  const password = String(formData.get('password') ?? '')

  if (!verifyAdminCredentials(username, password)) {
    redirect('/admin/login?error=invalid')
  }

  await createAdminSession()
  redirect('/admin')
}

export async function logoutAdmin() {
  await clearAdminSession()
  redirect('/admin/login')
}

export async function createProduct(formData: FormData) {
  const parsed = productFormSchema.parse({
    name: formData.get('name'),
    slug: formData.get('slug'),
    description: formData.get('description'),
    basePrice: formData.get('basePrice'),
    stock: formData.get('stock'),
    trackStock: formData.get('trackStock') === 'on',
    categoryId: formData.get('categoryId'),
    active: formData.get('active') === 'on',
  })

  await prisma.product.create({ data: parsed })
  redirect('/admin/products')
}
