import { describe, expect, it } from 'vitest'
import { securityHeaders } from '../src/lib/security/headers.mjs'

describe('securityHeaders', () => {
  it('returns baseline security headers without HSTS outside production', () => {
    const headers = securityHeaders('development')

    expect(headers).toContainEqual({ key: 'X-Content-Type-Options', value: 'nosniff' })
    expect(headers).toContainEqual({ key: 'X-Frame-Options', value: 'DENY' })
    expect(headers).toContainEqual({
      key: 'Referrer-Policy',
      value: 'strict-origin-when-cross-origin',
    })
    expect(headers).toContainEqual({
      key: 'Permissions-Policy',
      value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    })
    expect(headers.some((header) => header.key === 'Strict-Transport-Security')).toBe(false)
  })

  it('adds HSTS in production', () => {
    expect(securityHeaders('production')).toContainEqual({
      key: 'Strict-Transport-Security',
      value: 'max-age=31536000; includeSubDomains; preload',
    })
  })
})
