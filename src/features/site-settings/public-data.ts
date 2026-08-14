import { prisma } from '@/lib/db/prisma'
import { projectPublicSiteSettings } from './public'

export async function readPublicSiteSettings() {
  const settings = await prisma.siteSetting.findUnique({
    where: { id: 'site' },
    select: {
      businessName: true,
      companyCopy: true,
      address: true,
      city: true,
      businessHours: true,
      whatsappPhone: true,
      phones: true,
      contactLinks: true,
    },
  })

  return projectPublicSiteSettings(settings ?? {})
}
