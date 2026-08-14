import { phoneSchema } from './validation'

type PublicSettingsSource = {
  [key: string]: unknown
  businessName?: unknown
  companyCopy?: unknown
  address?: unknown
  city?: unknown
  businessHours?: unknown
  whatsappPhone?: unknown
  phones?: unknown
  contactLinks?: unknown
}

type PublicSiteSettings = {
  businessName?: string
  companyCopy?: string
  address?: string
  city?: string
  businessHours?: string
  phones?: string[]
  contactLinks?: string[]
}

function text(value: unknown) {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

function validPhone(value: unknown) {
  return typeof value === 'string' && phoneSchema.safeParse(value).success
    ? value.trim()
    : undefined
}

function validContactLink(value: unknown) {
  if (typeof value !== 'string') return undefined

  try {
    const link = new URL(value)
    return link.protocol === 'https:' ? link.href : undefined
  } catch {
    return undefined
  }
}

function unique(values: Array<string | undefined>) {
  return [...new Set(values.filter((value): value is string => Boolean(value)))]
}

export function projectPublicSiteSettings(settings: PublicSettingsSource): PublicSiteSettings {
  const businessName = text(settings.businessName)
  const companyCopy = text(settings.companyCopy)
  const address = text(settings.address)
  const city = text(settings.city)
  const businessHours = text(settings.businessHours)
  const phones = unique([
    validPhone(settings.whatsappPhone),
    ...(Array.isArray(settings.phones) ? settings.phones.map(validPhone) : []),
  ])
  const contactLinks = unique(
    Array.isArray(settings.contactLinks) ? settings.contactLinks.map(validContactLink) : []
  )

  return {
    ...(businessName ? { businessName } : {}),
    ...(companyCopy ? { companyCopy } : {}),
    ...(address ? { address } : {}),
    ...(city ? { city } : {}),
    ...(businessHours ? { businessHours } : {}),
    ...(phones.length ? { phones } : {}),
    ...(contactLinks.length ? { contactLinks } : {}),
  }
}
