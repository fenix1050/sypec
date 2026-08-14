import { describe, expect, it } from 'vitest'
import {
  SITE_SETTINGS_ID,
  updateSiteSettings,
  type SiteSettingsInput,
} from '@/features/site-settings/management'
import { projectPublicSiteSettings } from '@/features/site-settings/public'
import { validateSiteSettings } from '@/features/site-settings/validation'

const admin = { id: 'admin-1', displayName: 'Admin', role: 'ADMIN' as const }
const editor = { id: 'editor-1', displayName: 'Editor', role: 'EDITOR' as const }

const input: SiteSettingsInput = {
  businessName: 'Sypec',
  whatsappPhone: '+595981123456',
  address: 'Av. Central 123',
  city: 'Asunción',
  businessHours: 'Lun-Vie 08:00-17:00',
  companyCopy: 'Suministros para construcción.',
  phones: ['+595981123456', '+595971654321'],
  contactLinks: ['https://wa.me/595981123456', 'https://www.instagram.com/sypec'],
}

describe('site settings', () => {
  it('updates only the fixed settings row and retains omitted optional fields', async () => {
    let updatedId = ''
    let saved: SiteSettingsInput | undefined

    await updateSiteSettings(admin, input, {
      update: async (id, next) => {
        updatedId = id
        saved = next
      },
    })

    expect(updatedId).toBe(SITE_SETTINGS_ID)
    expect(saved).toEqual(input)
    const compatibleInput = validateSiteSettings({
      businessName: 'Sypec',
      whatsappPhone: '+595981123456',
    })
    expect(compatibleInput).not.toHaveProperty('address')
    expect(compatibleInput).not.toHaveProperty('phones')
    expect(compatibleInput).not.toHaveProperty('contactLinks')
  })

  it('rejects malformed phones and unsafe contact links', () => {
    expect(() => validateSiteSettings({ ...input, whatsappPhone: 'not-a-phone' })).toThrow()
    expect(() => validateSiteSettings({ ...input, phones: ['+595981123456', 'abc'] })).toThrow()
    expect(() =>
      validateSiteSettings({ ...input, contactLinks: ['javascript:alert(1)'] })
    ).toThrow()
  })

  it('omits absent, invalid, and administrative fields from the public projection', () => {
    expect(
      projectPublicSiteSettings({
        ...input,
        whatsappPhone: 'invalid',
        phones: ['+595981123456', 'invalid'],
        contactLinks: ['https://wa.me/595981123456', 'javascript:alert(1)'],
        orderMessageTemplate: 'internal template',
        deliveryAreas: 'internal areas',
      })
    ).toEqual({
      businessName: 'Sypec',
      companyCopy: 'Suministros para construcción.',
      address: 'Av. Central 123',
      city: 'Asunción',
      businessHours: 'Lun-Vie 08:00-17:00',
      phones: ['+595981123456'],
      contactLinks: ['https://wa.me/595981123456'],
    })

    expect(
      projectPublicSiteSettings({
        businessName: 'Sypec',
        whatsappPhone: 'invalid',
        contactLinks: ['javascript:alert(1)'],
        deliveryNotes: 'administrative data',
      })
    ).toEqual({ businessName: 'Sypec' })
  })

  it('denies EDITOR and unauthenticated updates before persistence', async () => {
    let writes = 0
    const port = {
      update: async () => {
        writes += 1
      },
    }

    await expect(updateSiteSettings(editor, input, port)).rejects.toThrow('Unauthorized')
    await expect(updateSiteSettings(null, input, port)).rejects.toThrow('Unauthorized')

    expect(writes).toBe(0)
  })
})
