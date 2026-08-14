'use server'

import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/db/prisma'
import { requirePermission } from '@/lib/auth/admin'
import { hashPassword } from '../auth/password'
import { assertSameOrigin } from '../auth/origin'
import {
  changeManagedUserRole,
  disableManagedUser,
  provisionManagedUser,
  revokeManagedUserSessions,
} from './management'

async function assertRequestOrigin() {
  const requestHeaders = await headers()
  assertSameOrigin({ origin: requestHeaders.get('origin'), host: requestHeaders.get('host') })
}

function userId(formData: FormData) {
  const value = String(formData.get('userId') ?? '')
  if (!value) throw new Error('Missing user id.')
  return value
}

function assertNotCurrentUser(actorId: string, targetId: string) {
  if (actorId === targetId) throw new Error('Unauthorized')
}

function role(formData: FormData) {
  const value = formData.get('role')
  if (value === 'ADMIN' || value === 'EDITOR') return value
  throw new Error('Invalid role.')
}

function managementPort(
  database: Pick<typeof prisma, 'user' | 'adminSession' | 'adminAuditEvent'>
) {
  return {
    createUser: async (input: {
      username: string
      displayName: string
      role: 'ADMIN' | 'EDITOR'
      passwordHash: string
    }) =>
      database.user.create({
        data: input,
        select: { id: true, username: true, displayName: true, role: true, active: true },
      }),
    disableUser: async (id: string) => {
      await database.user.update({ where: { id }, data: { active: false } })
    },
    changeRole: async (id: string, nextRole: 'ADMIN' | 'EDITOR') => {
      await database.user.update({ where: { id }, data: { role: nextRole } })
    },
    revokeSessions: async (userId: string) => {
      await database.adminSession.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      })
    },
    createAuditEvent: async (event: { actorId: string; targetId: string; action: string }) => {
      await database.adminAuditEvent.create({ data: event })
    },
  }
}

export async function provisionAdminUser(formData: FormData) {
  await assertRequestOrigin()
  const actor = await requirePermission('admin:all')
  const username = String(formData.get('username') ?? '').trim()
  const displayName = String(formData.get('displayName') ?? '').trim()
  const password = String(formData.get('password') ?? '')
  if (!username || !displayName || !password) throw new Error('Invalid user details.')

  const passwordHash = await hashPassword(password)
  await prisma.$transaction((database) =>
    provisionManagedUser(
      actor,
      { username, displayName, role: role(formData), passwordHash },
      managementPort(database)
    )
  )
  revalidatePath('/admin/users')
}

export async function disableAdminUser(formData: FormData) {
  await assertRequestOrigin()
  const actor = await requirePermission('admin:all')
  const targetId = userId(formData)
  assertNotCurrentUser(actor.id, targetId)
  await prisma.$transaction((database) =>
    disableManagedUser(actor, targetId, managementPort(database))
  )
  revalidatePath('/admin/users')
}

export async function changeAdminUserRole(formData: FormData) {
  await assertRequestOrigin()
  const actor = await requirePermission('admin:all')
  const targetId = userId(formData)
  assertNotCurrentUser(actor.id, targetId)
  await prisma.$transaction((database) =>
    changeManagedUserRole(actor, targetId, role(formData), managementPort(database))
  )
  revalidatePath('/admin/users')
}

export async function revokeAdminUserSessions(formData: FormData) {
  await assertRequestOrigin()
  const actor = await requirePermission('admin:all')
  await prisma.$transaction((database) =>
    revokeManagedUserSessions(actor, userId(formData), managementPort(database))
  )
  revalidatePath('/admin/users')
}
