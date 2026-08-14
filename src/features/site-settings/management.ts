import { validateSiteSettings, type SiteSettingsInput } from './validation'

export const SITE_SETTINGS_ID = 'site'

type SettingsActor = { role: 'ADMIN' | 'EDITOR' }

type SiteSettingsPort = {
  update(id: typeof SITE_SETTINGS_ID, input: SiteSettingsInput): Promise<void>
}

export type { SiteSettingsInput } from './validation'

export async function updateSiteSettings(
  actor: SettingsActor | null,
  input: SiteSettingsInput,
  port: SiteSettingsPort
) {
  if (actor?.role !== 'ADMIN') throw new Error('Unauthorized')

  await port.update(SITE_SETTINGS_ID, validateSiteSettings(input))
}
