'use server'

import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { Prisma } from '@prisma/client'
import { requirePermission } from '@/lib/auth/admin'
import { prisma } from '@/lib/db/prisma'
import { assertSameOrigin } from '../auth/origin'
import { updateSiteSettings } from '@/features/site-settings/management'

function optionalText(formData: FormData, name: string) {
  return String(formData.get(name) ?? '').trim() || undefined
}

function lines(formData: FormData, name: string) {
  const values = String(formData.get(name) ?? '')
    .split('\n')
    .map((value) => value.trim())
    .filter(Boolean)

  return values.length ? values : undefined
}

export async function saveSiteSettings(formData: FormData) {
  const requestHeaders = await headers()
  assertSameOrigin({ origin: requestHeaders.get('origin'), host: requestHeaders.get('host') })
  const actor = await requirePermission('admin:all')

  await updateSiteSettings(
    actor,
    {
      businessName: String(formData.get('businessName') ?? ''),
      whatsappPhone: String(formData.get('whatsappPhone') ?? ''),
      address: optionalText(formData, 'address'),
      city: optionalText(formData, 'city'),
      businessHours: optionalText(formData, 'businessHours'),
      companyCopy: optionalText(formData, 'companyCopy'),
      phones: lines(formData, 'phones'),
      contactLinks: lines(formData, 'contactLinks'),
    },
    {
      update: async (id, input) => {
        await prisma.siteSetting.update({
          where: { id },
          data: {
            businessName: input.businessName,
            whatsappPhone: input.whatsappPhone,
            address: input.address ?? null,
            city: input.city ?? null,
            businessHours: input.businessHours ?? null,
            companyCopy: input.companyCopy ?? null,
            phones: input.phones ?? Prisma.JsonNull,
            contactLinks: input.contactLinks ?? Prisma.JsonNull,
          },
        })
      },
    }
  )
  revalidatePath('/admin/settings')
}
