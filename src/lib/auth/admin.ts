import { cookies } from 'next/headers'
import { prisma } from '@/lib/db/prisma'
import {
  adminSessionCookie,
  createAuditEvent,
  createSessionToken,
  hashSessionToken,
  verifyPassword,
} from '@/features/admin/auth/password'
import {
  requireAuthenticatedUser,
  requirePermission as requireAdminPermission,
  type AdminPermission,
} from '@/features/admin/auth/authorization'

const cookieName = 'sypec_admin'
const sessionMaxAge = 60 * 60 * 8

const sessionPort = {
  async findSession(token: string) {
    return prisma.adminSession.findUnique({
      where: { tokenHash: hashSessionToken(token) },
      include: { user: { select: { id: true, displayName: true, active: true, role: true } } },
    })
  },
  async touchSession(id: string) {
    await prisma.adminSession.update({ where: { id }, data: { lastUsedAt: new Date() } })
  },
}

export async function authenticateAdmin(username: string, password: string) {
  const user = await prisma.user.findUnique({ where: { username } })
  const passwordMatches = await verifyPassword(password, user?.passwordHash ?? '')
  return user && user.active && passwordMatches ? user : null
}

export async function createAdminSession(userId: string) {
  const token = createSessionToken()
  const expiresAt = new Date(Date.now() + sessionMaxAge * 1000)
  await prisma.adminSession.create({
    data: { userId, tokenHash: hashSessionToken(token), expiresAt },
  })
  const store = await cookies()
  store.set(cookieName, token, adminSessionCookie(sessionMaxAge))
}

export async function clearAdminSession() {
  const store = await cookies()
  const token = store.get(cookieName)?.value
  if (token) {
    const session = await prisma.adminSession.findUnique({
      where: { tokenHash: hashSessionToken(token) },
    })
    if (session) {
      const revoked = await prisma.adminSession.updateMany({
        where: { id: session.id, revokedAt: null },
        data: { revokedAt: new Date() },
      })
      if (revoked.count)
        await prisma.adminAuditEvent.create({
          data: createAuditEvent(session.userId, session.id, 'SESSION_REVOKED'),
        })
    }
  }
  store.delete({ name: cookieName, path: '/admin' })
}

export async function getCurrentAdminUser() {
  const store = await cookies()
  const token = store.get(cookieName)?.value
  if (!token) return null

  try {
    return await requireAuthenticatedUser({ token, port: sessionPort })
  } catch {
    return null
  }
}

export async function requirePermission(permission: AdminPermission) {
  const store = await cookies()
  return requireAdminPermission({
    token: store.get(cookieName)?.value,
    permission,
    port: sessionPort,
  })
}

export async function isAdminAuthenticated() {
  return Boolean(await getCurrentAdminUser())
}
