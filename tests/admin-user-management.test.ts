import { describe, expect, it } from 'vitest'
import {
  changeManagedUserRole,
  disableManagedUser,
  listManagedUsers,
  provisionManagedUser,
  revokeManagedUserSessions,
  type ManagedUser,
} from '@/features/admin/users/management'

const admin = { id: 'admin-1', displayName: 'Admin', role: 'ADMIN' as const }
const editor = { id: 'editor-1', displayName: 'Editor', role: 'EDITOR' as const }

function user(id = 'user-1'): ManagedUser {
  return { id, username: 'editor', displayName: 'Editor', role: 'EDITOR', active: true }
}

describe('admin user management', () => {
  it('denies EDITOR before reading protected users or mutating them', async () => {
    let reads = 0
    let mutations = 0

    await expect(
      listManagedUsers(editor, { listUsers: async () => ((reads += 1), []) })
    ).rejects.toThrow('Unauthorized')
    await expect(
      provisionManagedUser(
        editor,
        { username: 'new', displayName: 'New', role: 'EDITOR', passwordHash: 'hash' },
        {
          createUser: async () => {
            mutations += 1
            return user()
          },
          createAuditEvent: async () => {
            mutations += 1
          },
        }
      )
    ).rejects.toThrow('Unauthorized')
    await expect(
      disableManagedUser(editor, 'user-1', {
        disableUser: async () => {
          mutations += 1
        },
        revokeSessions: async () => {
          mutations += 1
        },
        createAuditEvent: async () => {
          mutations += 1
        },
      })
    ).rejects.toThrow('Unauthorized')
    await expect(
      changeManagedUserRole(editor, 'user-1', 'ADMIN', {
        changeRole: async () => {
          mutations += 1
        },
        revokeSessions: async () => {
          mutations += 1
        },
        createAuditEvent: async () => {
          mutations += 1
        },
      })
    ).rejects.toThrow('Unauthorized')
    await expect(
      revokeManagedUserSessions(editor, 'user-1', {
        revokeSessions: async () => {
          mutations += 1
        },
        createAuditEvent: async () => {
          mutations += 1
        },
      })
    ).rejects.toThrow('Unauthorized')

    expect(reads).toBe(0)
    expect(mutations).toBe(0)
  })

  it('provisions, disables, changes roles, and revokes sessions with secret-free audit records', async () => {
    const auditEvents: unknown[] = []
    let sessionRevocations = 0

    await provisionManagedUser(
      admin,
      { username: 'new', displayName: 'New', role: 'EDITOR', passwordHash: 'secret-hash' },
      {
        createUser: async () => user('new-user'),
        createAuditEvent: async (event) => void auditEvents.push(event),
      }
    )
    await disableManagedUser(admin, 'new-user', {
      disableUser: async () => undefined,
      revokeSessions: async () => void (sessionRevocations += 1),
      createAuditEvent: async (event) => void auditEvents.push(event),
    })
    await changeManagedUserRole(admin, 'new-user', 'ADMIN', {
      changeRole: async () => undefined,
      revokeSessions: async () => void (sessionRevocations += 1),
      createAuditEvent: async (event) => void auditEvents.push(event),
    })
    await revokeManagedUserSessions(admin, 'new-user', {
      revokeSessions: async () => void (sessionRevocations += 1),
      createAuditEvent: async (event) => void auditEvents.push(event),
    })

    expect(sessionRevocations).toBe(3)
    expect(auditEvents).toEqual([
      { actorId: 'admin-1', targetId: 'new-user', action: 'USER_PROVISIONED' },
      { actorId: 'admin-1', targetId: 'new-user', action: 'USER_DISABLED' },
      { actorId: 'admin-1', targetId: 'new-user', action: 'USER_ROLE_CHANGED' },
      { actorId: 'admin-1', targetId: 'new-user', action: 'USER_SESSIONS_REVOKED' },
    ])
    expect(JSON.stringify(auditEvents)).not.toContain('secret-hash')
    expect(JSON.stringify(auditEvents)).not.toContain('password')
  })
})
