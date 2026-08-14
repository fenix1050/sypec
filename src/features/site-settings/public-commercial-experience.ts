export type PublicContactSettings = {
  phones?: string[]
  contactLinks?: string[]
}

export const publicNavigation = [
  { href: '/', label: 'Inicio' },
  { href: '/productos', label: 'Catálogo' },
  { href: '/carrito', label: 'Carrito' },
  { href: '/contacto', label: 'Contacto' },
]

const quoteMessage = 'Hola, quiero cotizar materiales para mi obra.'
const assetFallback = 'Imagen temporal de materiales para construcción.'

function safeLinks(links: string[] | undefined) {
  return (links ?? []).filter((link) => {
    try {
      return new URL(link).protocol === 'https:'
    } catch {
      return false
    }
  })
}

export function resolveCommercialActions(settings: PublicContactSettings) {
  const phone = settings.phones?.[0]?.replace(/\D/g, '')
  const contactLinks = safeLinks(settings.contactLinks)

  return {
    catalogHref: '/productos',
    contactHref: '/contacto',
    contactLinks,
    hasContactMethod: Boolean(phone || contactLinks.length),
    ...(phone
      ? { quoteHref: `https://wa.me/${phone}?text=${encodeURIComponent(quoteMessage)}` }
      : {}),
  }
}

export function resolveTemporaryAsset(src?: string) {
  return { fallback: assetFallback, ...(src ? { src } : {}) }
}
