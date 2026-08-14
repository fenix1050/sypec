import { describe, expect, it } from 'vitest'
import { assertSameOrigin, isSameOrigin } from '@/features/admin/auth/origin'

describe('Origin and Host validation', () => {
  it('accepts an exact HTTP or HTTPS Origin and Host match', () => {
    expect(isSameOrigin({ origin: 'https://sypec.com.py', host: 'sypec.com.py' })).toBe(true)
    expect(isSameOrigin({ origin: 'http://localhost:3000', host: 'localhost:3000' })).toBe(true)
  })

  it('rejects missing, malformed, foreign, and path-bearing origins', () => {
    const invalidHeaders = [
      { origin: null, host: 'sypec.com.py' },
      { origin: 'not a URL', host: 'sypec.com.py' },
      { origin: 'https://attacker.example', host: 'sypec.com.py' },
      { origin: 'https://sypec.com.py/admin', host: 'sypec.com.py' },
    ]

    for (const headers of invalidHeaders) {
      expect(isSameOrigin(headers)).toBe(false)
      expect(() => assertSameOrigin(headers)).toThrow('Invalid request origin')
    }
  })
})
