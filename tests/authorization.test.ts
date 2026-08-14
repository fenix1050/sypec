import { describe, expect, it } from 'vitest'
import {
  hasPermission,
  requirePermission,
  type AdminPermission,
  type AdminSession,
} from '@/features/admin/auth/authorization'

const now = new Date('2026-08-14T12:00:00.000Z')

function session(role: 'ADMIN' | 'EDITOR', active = true): AdminSession {
  return {
    id: 'session-1',
    expiresAt: new Date('2026-08-14T13:00:00.000Z'),
    revokedAt: null,
    user: { id: 'user-1', displayName: 'Test User', active, role },
  }
}

describe('admin authorization', () => {
  it('grants every permission to ADMIN and only catalog permissions to EDITOR', () => {
    const permissions: AdminPermission[] = [
      'admin:all',
      'product:write',
      'category:write',
      'stock:write',
      'price:write',
      'image:write',
    ]

    expect(permissions.every((permission) => hasPermission('ADMIN', permission))).toBe(true)
    expect(hasPermission('EDITOR', 'admin:all')).toBe(false)
    expect(hasPermission('EDITOR', 'product:write')).toBe(true)
    expect(hasPermission('EDITOR', 'category:write')).toBe(true)
    expect(hasPermission('EDITOR', 'stock:write')).toBe(true)
    expect(hasPermission('EDITOR', 'price:write')).toBe(true)
    expect(hasPermission('EDITOR', 'image:write')).toBe(true)
    expect(hasPermission('UNKNOWN' as 'ADMIN', 'product:write')).toBe(false)
  })

  it('resolves the current session user and denies before touching an invalid or forbidden session', async () => {
    let touches = 0
    const port = {
      findSession: async () => session('EDITOR'),
      touchSession: async () => {
        touches += 1
      },
    }

    await expect(
      requirePermission({ token: 'opaque', permission: 'product:write', port, now })
    ).resolves.toMatchObject({
      id: 'user-1',
      role: 'EDITOR',
    })
    expect(touches).toBe(1)

    await expect(
      requirePermission({ token: 'opaque', permission: 'admin:all', port, now })
    ).rejects.toThrow('Unauthorized')
    expect(touches).toBe(1)

    await expect(
      requirePermission({
        token: 'opaque',
        permission: 'product:write',
        port: { ...port, findSession: async () => session('ADMIN', false) },
        now,
      })
    ).rejects.toThrow('Unauthorized')
    expect(touches).toBe(1)
  })
})
