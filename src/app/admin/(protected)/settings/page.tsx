import { redirect } from 'next/navigation'
import { SettingsManagement } from '@/features/admin/settings/management'
import { requirePermission } from '@/lib/auth/admin'
import { prisma } from '@/lib/db/prisma'

export const dynamic = 'force-dynamic'

export default async function AdminSettingsPage() {
  try {
    await requirePermission('admin:all')
  } catch {
    redirect('/admin/login')
  }

  const settings = await prisma.siteSetting.findUnique({ where: { id: 'site' } })
  if (!settings) return <p className="text-slate-600">No se encontraron los datos del sitio.</p>

  return <SettingsManagement settings={settings} />
}
