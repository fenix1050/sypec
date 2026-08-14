import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db/prisma'
import { requirePermission } from '@/lib/auth/admin'
import {
  changeAdminUserRole,
  disableAdminUser,
  provisionAdminUser,
  revokeAdminUserSessions,
} from '@/features/admin/users/actions'

export const dynamic = 'force-dynamic'

export default async function AdminUsersPage() {
  let actor
  try {
    actor = await requirePermission('admin:all')
  } catch {
    redirect('/admin/login')
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'asc' },
    select: { id: true, username: true, displayName: true, role: true, active: true },
  })

  return (
    <>
      <h2>Nuevo usuario</h2>
      <form action={provisionAdminUser}>
        <input name="displayName" required placeholder="Nombre" />
        <input name="username" required placeholder="Usuario" />
        <input name="password" required type="password" placeholder="Contraseña" />
        <select name="role" defaultValue="EDITOR">
          <option value="EDITOR">Editor</option>
          <option value="ADMIN">Administrador</option>
        </select>
        <button>Crear usuario</button>
      </form>
      <h2>Usuarios y sesiones</h2>
      {users.map((user) => (
        <article key={user.id}>
          <p>{user.displayName}</p>
          <p>
            {user.username} · {user.active ? 'Activo' : 'Desactivado'}
          </p>
          {user.id !== actor.id ? (
            <form action={changeAdminUserRole}>
              <input type="hidden" name="userId" value={user.id} />
              <select name="role" defaultValue={user.role}>
                <option value="ADMIN">Administrador</option>
                <option value="EDITOR">Editor</option>
              </select>
              <button>Cambiar rol</button>
            </form>
          ) : (
            <span>Sesión actual</span>
          )}
          {user.active && user.id !== actor.id ? (
            <form action={disableAdminUser}>
              <input type="hidden" name="userId" value={user.id} />
              <button>Desactivar</button>
            </form>
          ) : null}
          <form action={revokeAdminUserSessions}>
            <input type="hidden" name="userId" value={user.id} />
            <button>Revocar sesiones</button>
          </form>
        </article>
      ))}
    </>
  )
}
