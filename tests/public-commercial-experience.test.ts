import { describe, expect, it } from 'vitest'
import {
  publicNavigation,
  resolveCommercialActions,
  resolveTemporaryAsset,
} from '@/features/site-settings/public-commercial-experience'

describe('public commercial experience', () => {
  it('keeps catalog, WhatsApp quote, and contact paths available together', () => {
    expect(resolveCommercialActions({ phones: ['+595981123456'] })).toMatchObject({
      catalogHref: '/productos',
      contactHref: '/contacto',
      quoteHref:
        'https://wa.me/595981123456?text=Hola%2C%20quiero%20cotizar%20materiales%20para%20mi%20obra.',
    })
  })

  it('omits a quote action when there is no sanitized phone', () => {
    expect(resolveCommercialActions({}).quoteHref).toBeUndefined()
  })

  it('omits malformed and missing contact links from public data', () => {
    expect(
      resolveCommercialActions({ contactLinks: ['javascript:alert(1)', ''] }).contactLinks
    ).toEqual([])
  })

  it('keeps a safe contact state without a phone or link', () => {
    expect(resolveCommercialActions({}).hasContactMethod).toBe(false)
  })

  it('uses fallback copy when a temporary local asset is unavailable', () => {
    expect(resolveTemporaryAsset(undefined)).toEqual({
      fallback: 'Imagen temporal de materiales para construcción.',
      src: undefined,
    })
  })

  it('keeps every public destination in the narrow navigation set', () => {
    expect(publicNavigation.map(({ href }) => href)).toEqual([
      '/',
      '/productos',
      '/carrito',
      '/contacto',
    ])
  })
})
