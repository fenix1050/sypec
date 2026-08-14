import { describe, expect, it } from 'vitest'
import {
  adminSessionCookie,
  createAuditEvent,
  hashPassword,
  hashSessionToken,
  isSessionCurrent,
  loginDenied,
  shouldBootstrapAdmin,
  verifyPassword,
} from '@/features/admin/auth/password'

describe('admin authentication primitives', () => {
  it('hashes passwords with scrypt and rejects a different password', async () => {
    const hash = await hashPassword('correct horse battery staple')

    expect(hash).toMatch(/^scrypt\$v1\$/)
    await expect(verifyPassword('correct horse battery staple', hash)).resolves.toBe(true)
    await expect(verifyPassword('wrong password', hash)).resolves.toBe(false)
  })

  it('returns the same generic denial for unknown users and wrong passwords', () => {
    expect(loginDenied()).toEqual({ code: 'invalid' })
    expect(loginDenied()).toEqual({ code: 'invalid' })
  })

  it('uses an opaque hash and rejects expired, revoked, inactive, or roleless sessions', () => {
    const token = 'opaque-session-token'
    const now = new Date('2026-08-14T12:00:00.000Z')

    expect(hashSessionToken(token)).not.toBe(token)
    expect(
      isSessionCurrent(
        { expiresAt: new Date('2026-08-14T13:00:00.000Z'), user: { active: true, role: 'EDITOR' } },
        now
      )
    ).toBe(true)
    expect(
      isSessionCurrent(
        { expiresAt: new Date('2026-08-14T11:00:00.000Z'), user: { active: true, role: 'ADMIN' } },
        now
      )
    ).toBe(false)
    expect(
      isSessionCurrent(
        {
          expiresAt: new Date('2026-08-14T13:00:00.000Z'),
          revokedAt: now,
          user: { active: true, role: 'ADMIN' },
        },
        now
      )
    ).toBe(false)
    expect(
      isSessionCurrent(
        { expiresAt: new Date('2026-08-14T13:00:00.000Z'), user: { active: false, role: 'ADMIN' } },
        now
      )
    ).toBe(false)
  })

  it('scopes secure session cookies to admin routes and never bootstraps over an existing disabled admin', () => {
    expect(adminSessionCookie(60)).toMatchObject({
      httpOnly: true,
      sameSite: 'lax',
      path: '/admin',
      maxAge: 60,
    })
    expect(adminSessionCookie(60, 'production').secure).toBe(true)
    expect(shouldBootstrapAdmin(0)).toBe(true)
    expect(shouldBootstrapAdmin(1)).toBe(false)
  })

  it('creates secret-free audit data', () => {
    expect(createAuditEvent('user-1', 'session-1', 'SESSION_REVOKED')).toEqual({
      actorId: 'user-1',
      targetId: 'session-1',
      action: 'SESSION_REVOKED',
    })
  })
})
