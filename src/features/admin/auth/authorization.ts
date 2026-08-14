import { isSessionCurrent } from './password'

export type AdminRole = 'ADMIN' | 'EDITOR'
export type AdminPermission =
  'admin:all' | 'product:write' | 'category:write' | 'stock:write' | 'price:write' | 'image:write'

export type AdminUser = {
  id: string
  displayName: string
  role: AdminRole
}

export type AdminSession = {
  id: string
  expiresAt: Date
  revokedAt: Date | null
  user: AdminUser & { active: boolean }
}

export type AdminSessionPort = {
  findSession(token: string): Promise<AdminSession | null>
  touchSession(id: string): Promise<void>
}

const editorPermissions: AdminPermission[] = [
  'product:write',
  'category:write',
  'stock:write',
  'price:write',
  'image:write',
]

export function hasPermission(role: AdminRole, permission: AdminPermission) {
  return role === 'ADMIN' || (role === 'EDITOR' && editorPermissions.includes(permission))
}

export function resolveCurrentUser(session: AdminSession | null, now = new Date()): AdminUser {
  if (!session || !isSessionCurrent(session, now)) throw new Error('Unauthorized')

  return { id: session.user.id, displayName: session.user.displayName, role: session.user.role }
}

export async function requireAuthenticatedUser({
  token,
  port,
  now,
}: {
  token: string | undefined
  port: AdminSessionPort
  now?: Date
}) {
  if (!token) throw new Error('Unauthorized')

  const session = await port.findSession(token)
  if (!session) throw new Error('Unauthorized')
  const user = resolveCurrentUser(session, now)
  await port.touchSession(session.id)
  return user
}

export async function requirePermission({
  token,
  permission,
  port,
  now,
}: {
  token: string | undefined
  permission: AdminPermission
  port: AdminSessionPort
  now?: Date
}) {
  if (!token) throw new Error('Unauthorized')

  const session = await port.findSession(token)
  if (!session) throw new Error('Unauthorized')
  const user = resolveCurrentUser(session, now)
  if (!hasPermission(user.role, permission)) throw new Error('Unauthorized')

  await port.touchSession(session.id)
  return user
}
