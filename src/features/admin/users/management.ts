import type { AdminRole, AdminUser } from '../auth/authorization'

export type ManagedUser = {
  id: string
  username: string
  displayName: string
  role: AdminRole
  active: boolean
}

type AuditEvent = { actorId: string; targetId: string; action: string }
type ProvisionInput = {
  username: string
  displayName: string
  role: AdminRole
  passwordHash: string
}

function requireAdministrator(actor: AdminUser) {
  if (actor.role !== 'ADMIN') throw new Error('Unauthorized')
}

function auditEvent(actorId: string, targetId: string, action: string): AuditEvent {
  return { actorId, targetId, action }
}

export async function listManagedUsers(
  actor: AdminUser,
  port: { listUsers: () => Promise<ManagedUser[]> }
) {
  requireAdministrator(actor)
  return port.listUsers()
}

export async function provisionManagedUser(
  actor: AdminUser,
  input: ProvisionInput,
  port: {
    createUser: (input: ProvisionInput) => Promise<ManagedUser>
    createAuditEvent: (event: AuditEvent) => Promise<void>
  }
) {
  requireAdministrator(actor)
  const user = await port.createUser(input)
  await port.createAuditEvent(auditEvent(actor.id, user.id, 'USER_PROVISIONED'))
  return user
}

export async function disableManagedUser(
  actor: AdminUser,
  userId: string,
  port: {
    disableUser: (userId: string) => Promise<void>
    revokeSessions: (userId: string) => Promise<void>
    createAuditEvent: (event: AuditEvent) => Promise<void>
  }
) {
  requireAdministrator(actor)
  await port.disableUser(userId)
  await port.revokeSessions(userId)
  await port.createAuditEvent(auditEvent(actor.id, userId, 'USER_DISABLED'))
}

export async function changeManagedUserRole(
  actor: AdminUser,
  userId: string,
  role: AdminRole,
  port: {
    changeRole: (userId: string, role: AdminRole) => Promise<void>
    revokeSessions: (userId: string) => Promise<void>
    createAuditEvent: (event: AuditEvent) => Promise<void>
  }
) {
  requireAdministrator(actor)
  await port.changeRole(userId, role)
  await port.revokeSessions(userId)
  await port.createAuditEvent(auditEvent(actor.id, userId, 'USER_ROLE_CHANGED'))
}

export async function revokeManagedUserSessions(
  actor: AdminUser,
  userId: string,
  port: {
    revokeSessions: (userId: string) => Promise<void>
    createAuditEvent: (event: AuditEvent) => Promise<void>
  }
) {
  requireAdministrator(actor)
  await port.revokeSessions(userId)
  await port.createAuditEvent(auditEvent(actor.id, userId, 'USER_SESSIONS_REVOKED'))
}
